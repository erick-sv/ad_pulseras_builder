import { expect, test } from "vitest";
import { createPreviewBracelet, createStoneDesign } from "../../src/catalog/previewBracelet";
import type { StoneMaterial } from "../../src/catalog/stoneCatalog";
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
