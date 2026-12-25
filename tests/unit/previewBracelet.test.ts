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

test("offers all thirteen complete palettes and avoids repeating the last preview", () => {
  const seen = new Map<number, Set<string>>([[8, new Set()], [10, new Set()]]);
  for (let index = 0; index < 13; index++) {
    const random = () => (index + 0.5) / 13;
    const [, ...stones] = createPreviewBracelet(realCatalog, random);
    const key = paletteKey(stones);
    expect(stones).toHaveLength(20);
    expect(new Set(stones.map((stone) => stone.name)).size).toBe(3);
    expect(stones.every((stone) => stone.diameterMm === stones[0].diameterMm)).toBe(true);
    seen.get(stones[0].diameterMm)!.add(key);
    const [, ...next] = createPreviewBracelet(realCatalog, random, key);
    expect(paletteKey(next)).not.toBe(key);
  }
  expect(seen.get(8)?.size).toBe(5);
  expect(seen.get(10)?.size).toBe(8);
});

test.each([8, 10])("changes palettes at %i mm even with a fixed random source", (diameter) => {
  const catalog = realCatalog.filter(({ stone }) => stone.diameterMm === diameter);
  const first = createStoneDesign(catalog, 20, () => 0);
  const next = createStoneDesign(catalog, 20, () => 0, first);
  expect(paletteKey(next)).not.toBe(paletteKey(first));
  expect(next.every((stone) => stone.diameterMm === diameter)).toBe(true);
});
