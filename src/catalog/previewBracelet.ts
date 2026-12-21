import { logoPlates, type Stone } from "../domain/replaceLogoPlate";
import type { StoneMaterial } from "./stoneCatalog";

const palettes = [
  ["Ágata negra", "Ágata amarillo miel", "Hematita gris plateada"],
  ["Aventurina azul marino", "Ágata azul", "Ágata blanca (Dragon Vein)"],
  ["Aventurina verde oscuro", "Aventurina verde claro", "Ágata blanca (Dragon Vein)"],
  ["Hematita azul", "Cornalina", "Ágata blanca (Dragon Vein)"],
  ["Ágata negra", "Rodonita", "Perlin Tourmaline"],
] as const;

// Start next to the plate, then reflect the same sequence across the bracelet.
const mirroredHalf = [2, 0, 0, 1, 1, 1, 0, 0, 2, 0];
const patterns = [
  [...mirroredHalf, ...[...mirroredHalf].reverse()],
  [0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 2, 2, 1, 1, 1, 0, 0, 0, 0, 0],
  [2, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 2, 0, 0, 1, 1, 0, 0, 0, 0],
];

export function createStoneDesign(
  catalog: readonly StoneMaterial[],
  count: number,
  random = Math.random,
  current: readonly Stone[] = [],
): readonly Stone[] {
  const diameter = catalog[0]?.stone.diameterMm;
  const materials = catalog.filter(({ stone }) => stone.diameterMm === diameter);
  if (materials.length === 0 || count <= 0) return [];

  const byName = new Map(materials.map(({ stone }) => [stone.name, stone]));
  const availablePalettes = palettes.map((names) => names.flatMap((name) => {
    const stone = byName.get(name);
    return stone ? [stone] : [];
  })).filter((palette) => palette.length === 3);
  if (availablePalettes.length === 0) {
    availablePalettes.push(Array.from({ length: Math.min(3, materials.length) }, () => {
      const index = Math.floor(random() * materials.length);
      return materials.splice(index, 1)[0].stone;
    }));
  }

  const makeDesign = (palette: readonly Stone[], pattern: readonly number[]) =>
    Array.from({ length: count }, (_, index) => {
      const offset = pattern === patterns[0]
        ? Math.floor(Math.min(index, count - 1 - index) * pattern.length / count)
        : Math.floor(index * pattern.length / count);
      return palette[pattern[offset] % palette.length];
    });

  if (current.length === 0) {
    const palette = availablePalettes[Math.floor(random() * availablePalettes.length)];
    return makeDesign(palette, patterns[Math.floor(random() * patterns.length)]);
  }

  const alternatives = availablePalettes.flatMap((palette) => patterns.map((pattern) => makeDesign(palette, pattern)))
    .filter((design) => design.some((stone, index) =>
      stone.name !== current[index]?.name || stone.finish !== current[index]?.finish));
  return alternatives.length > 0 ? alternatives[Math.floor(random() * alternatives.length)] : current;
}

export function createPreviewBracelet(catalog: readonly StoneMaterial[], random = Math.random) {
  return [logoPlates.chica, ...createStoneDesign(catalog, 20, random)];
}
