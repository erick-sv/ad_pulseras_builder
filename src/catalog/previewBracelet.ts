import { logoPlates } from "../domain/replaceLogoPlate";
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

export function createPreviewBracelet(catalog: readonly StoneMaterial[], random = Math.random) {
  const diameter = catalog[0]?.stone.diameterMm;
  const materials = catalog.filter(({ stone }) => stone.diameterMm === diameter);
  if (materials.length === 0) return [];

  const byName = new Map(materials.map(({ stone }) => [stone.name, stone]));
  const availablePalettes = palettes.map((names) => names.flatMap((name) => {
    const stone = byName.get(name);
    return stone ? [stone] : [];
  })).filter((palette) => palette.length === 3);
  const palette = availablePalettes.length > 0
    ? availablePalettes[Math.floor(random() * availablePalettes.length)]
    : Array.from({ length: Math.min(3, materials.length) }, () => {
      const index = Math.floor(random() * materials.length);
      return materials.splice(index, 1)[0].stone;
    });

  const pattern = patterns[Math.floor(random() * patterns.length)];
  return [logoPlates.chica, ...pattern.map((index) => palette[index % palette.length])];
}
