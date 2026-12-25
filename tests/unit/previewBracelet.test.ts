import { expect, test } from "vitest";
import { createPreviewBracelet, createStoneDesign, paletteKey } from "../../src/catalog/previewBracelet";
import type { StoneMaterial } from "../../src/catalog/stoneCatalog";
import entries from "../../public/catalog/materials.json";
import { logoPlates } from "../../src/domain/replaceLogoPlate";

const material = (name: string, diameterMm: 8 | 10): StoneMaterial => ({
  stone: { kind: "stone", name, diameterMm },
  color: "#24252b",
  roughness: 0.3,
  textureUrl: "assets/materials/example.webp",
});

test("uses a compatible AD palette and mirrors the stones around the small plate", () => {
  const palette = ["Ágata negra", "Ágata amarillo miel", "Hematita gris plateada"];
  const catalog = [...palette.map((name) => material(name, 10)), material(palette[0], 8)];
  const [plate, ...stones] = createPreviewBracelet(catalog, () => 0);
  expect(plate).toBe(logoPlates.chica);
  expect(stones).toHaveLength(20);
  expect(new Set(stones.map(({ name }) => name))).toEqual(new Set(palette));
  expect(stones.slice(0, 10)).toEqual(stones.slice(10).reverse());
  expect(stones.every((stone) => stone.kind === "stone" && stone.diameterMm === 10)).toBe(true);
});

test("can choose a different distribution and supports a catalog with one material", () => {
  const catalog = ["Ágata negra", "Ágata amarillo miel", "Hematita gris plateada"]
    .map((name) => material(name, 8));
  const blocks = createPreviewBracelet(catalog, () => 0.9);
  expect(blocks.slice(1, 11)).not.toEqual(blocks.slice(11).reverse());
  expect(blocks).toHaveLength(21);
  expect(createPreviewBracelet([catalog[0]], () => 0.9)).toEqual([
    logoPlates.chica, ...Array.from({ length: 20 }, () => catalog[0].stone),
  ]);
});

test("varies block lengths and never returns the current design when alternatives exist", () => {
  const catalog = ["Ágata negra", "Ágata amarillo miel", "Hematita gris plateada"]
    .map((name) => material(name, 10));
  let seed = 42;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const seen = new Set<string>();
  let current = createStoneDesign(catalog, 19, random);
  for (let index = 0; index < 40; index++) {
    const next = createStoneDesign(catalog, 19, random, current);
    expect(next).toHaveLength(19);
    expect(next).not.toEqual(current);
    seen.add(next.map(({ name }) => name).join("|"));
    current = next;
  }
  expect(seen.size).toBeGreaterThan(15);

  const fixed = createStoneDesign(catalog, 19, () => 0);
  expect(createStoneDesign(catalog, 19, () => 0, fixed)).not.toEqual(fixed);
});

const realCatalog = entries.map(({ name, diameterMm }) => material(name, diameterMm as 8 | 10));

test("offers thirteen palettes and two inspired designs and avoids repeating the last preview", () => {
  const seen = new Map<number, Set<string>>([[8, new Set()], [10, new Set()]]);
  for (let index = 0; index < 15; index++) {
    const random = () => (index + 0.5) / 15;
    const [, ...stones] = createPreviewBracelet(realCatalog, random);
    const key = paletteKey(stones);
    expect(stones).toHaveLength(20);
    expect(new Set(stones.map((stone) => stone.name)).size).toBe(index === 13 ? 2 : 3);
    expect(stones.every((stone) => stone.diameterMm === stones[0].diameterMm)).toBe(true);
    seen.get(stones[0].diameterMm)!.add(key);
    const [, ...next] = createPreviewBracelet(realCatalog, random, key);
    expect(paletteKey(next)).not.toBe(key);
  }
  expect(seen.get(8)?.size).toBe(7);
  expect(seen.get(10)?.size).toBe(8);
});

test.each([8, 10])("changes palettes at %i mm even with a fixed random source", (diameter) => {
  const catalog = realCatalog.filter(({ stone }) => stone.diameterMm === diameter);
  const first = createStoneDesign(catalog, 20, () => 0);
  const next = createStoneDesign(catalog, 20, () => 0, first);
  expect(paletteKey(next)).not.toBe(paletteKey(first));
  expect(next.every((stone) => stone.diameterMm === diameter)).toBe(true);
});

test("keeps every color in all four layouts for every preview palette", () => {
  for (let index = 0; index < 13; index++) {
    for (const pattern of [0, 0.25, 0.5, 0.75]) {
      const choices = [(index + 0.5) / 15, pattern];
      const [plate, ...stones] = createPreviewBracelet(realCatalog, () => choices.shift() ?? 0);
      expect(plate).toBe(logoPlates.chica);
      expect(stones).toHaveLength(20);
      expect(new Set(stones.map((stone) => stone.name)).size).toBe(3);
      expect(stones[0]).toBe(stones.at(-1));
      if (pattern !== 0.75) expect(stones).toEqual([...stones].reverse());
    }
  }
});

const accentCatalog = [
  { ...material("Hematita azul", 10), color: "#33497f", metalness: 0.72 },
  { ...material("Cornalina", 10), color: "#aa5522" },
  { ...material("Ágata blanca (Dragon Vein)", 10), color: "#eeeeee" },
];

test.each([19, 20])("places exactly two metallic accents around the plate at %i stones", (count) => {
  const stones = createStoneDesign(accentCatalog, count, () => 0.6);
  expect(stones).toHaveLength(count);
  expect(stones).toEqual([...stones].reverse());
  expect(stones[0]).toBe(accentCatalog[0].stone);
  expect(stones.filter((stone) => stone === stones[0])).toHaveLength(2);
});

test("orders a gradient by brightness instead of palette order", () => {
  const catalog = accentCatalog.map((item, index) => ({ ...item, color: ["#888888", "#111111", "#ffffff"][index] }));
  for (const direction of [0, 0.9]) {
    const choices = [0, 0.3, direction];
    const stones = createStoneDesign(catalog, 19, () => choices.shift() ?? 0.5);
    const half = stones.slice(0, 10);
    const expected = [catalog[1].stone, catalog[0].stone, catalog[2].stone];
    if (!direction) expected.reverse();
    expect(half.filter((stone, index) => stone !== half[index - 1])).toEqual(expected);
    expect(stones).toEqual([...stones].reverse());
  }
});

test.each([
  ["Hematita dorada", ["Piedra volcánica", "Hematita dorada"], [1, 0, 0, 0, 1, 0, 0, 0, 0, 0]],
  ["Sugilita morada", ["Sugilita morada", "Ágata blanca", "Jade azul"], [0, 0, 1, 2, 2, 2, 1, 0, 0, 0]],
] as const)("mirrors the inspired design starting with %s using only compatible stones", (_, names, indices) => {
  const catalog = realCatalog.filter(({ stone }) => names.some((name) => name === stone.name));
  const [plate, ...stones] = createPreviewBracelet(catalog, () => 0.99);
  expect(plate).toBe(logoPlates.chica);
  expect(stones.every((stone) => stone.diameterMm === 8)).toBe(true);
  const half = indices.map((index) => names[index]);
  expect(stones.map((stone) => stone.name)).toEqual([...half, ...half.reverse()]);

  const partial = catalog.filter(({ stone }) => stone.name !== names[0]);
  const [, ...fallback] = createPreviewBracelet(partial, () => 0.99);
  expect(fallback).toHaveLength(20);
  expect(fallback.every((stone) => partial.some((item) => item.stone === stone))).toBe(true);
});
