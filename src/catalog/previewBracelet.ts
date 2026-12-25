import { logoPlates, type Stone } from "../domain/replaceLogoPlate";
import type { StoneMaterial } from "./stoneCatalog";

const palettes = {
  10: [
    ["Ágata negra", "Ágata amarillo miel", "Hematita gris plateada"],
    ["Aventurina azul marino", "Ágata azul", "Ágata blanca (Dragon Vein)"],
    ["Aventurina verde oscuro", "Aventurina verde claro", "Ágata blanca (Dragon Vein)"],
    ["Hematita azul", "Cornalina", "Ágata blanca (Dragon Vein)"],
    ["Ágata negra", "Rodonita", "Perlin Tourmaline"],
    ["Obsidiana", "Hematita púrpura", "Hematita gris plateada"],
    ["Piedra volcánica", "Jaspe dálmata", "Cornalina"],
    ["Rodonita", "Ágata rosa", "Hematita gris plateada"],
  ],
  8: [
    ["Piedra volcánica", "Labradorita gris", "Hematita dorada"],
    ["Jade azul", "Jade azul cielo", "Hematita plateada"],
    ["Jade verde oscuro", "Prehnita", "Ágata blanca"],
    ["Cuarzo ahumado", "Ojo de gato rosa", "Jade blanco y rosa"],
    ["Jaspe beige", "Cornalina", "Hematita dorada"],
  ],
} as const;

const layouts = [
  { mirrored: true, blocks: [[2, 1], [0, 2], [1, 3], [0, 2], [2, 1], [0, 1]] },
  { mirrored: false, blocks: [[0, 4], [1, 3], [2, 5], [1, 3], [0, 5]] },
  { mirrored: false, blocks: [[2, 1], [0, 4], [1, 2], [0, 4], [2, 1], [0, 2], [1, 2], [0, 4]] },
] as const;

function sameMaterial(stone: Stone, other?: Stone) {
  return stone.name === other?.name && stone.finish === other.finish;
}

function compatiblePalettes(catalog: readonly StoneMaterial[], diameter: 8 | 10) {
  const byName = new Map(catalog.filter(({ stone }) => stone.diameterMm === diameter)
    .map(({ stone }) => [stone.name, stone]));
  return palettes[diameter].map((names) => names.flatMap((name) => {
    const stone = byName.get(name);
    return stone ? [stone] : [];
  })).filter((palette) => palette.length === 3);
}

export function paletteKey(stones: readonly Stone[]) {
  return JSON.stringify([...new Set(stones.map((stone) => [stone.diameterMm, stone.name].join(":")))].sort());
}

function choosePalette(options: Stone[][], previous: string, random: () => number) {
  const alternatives = options.filter((palette) => paletteKey(palette) !== previous);
  const pool = alternatives.length ? alternatives : options;
  return pool[Math.floor(random() * pool.length)];
}

export function createStoneDesign(
  catalog: readonly StoneMaterial[],
  count: number,
  random = Math.random,
  current: readonly Stone[] = [],
): readonly Stone[] {
  const diameter = catalog[0]?.stone.diameterMm;
  const materials = catalog.filter(({ stone }) => stone.diameterMm === diameter);
  if (materials.length === 0 || count <= 0) return [];

  const availablePalettes = compatiblePalettes(materials, diameter);
  if (availablePalettes.length === 0) {
    const pool = [...materials];
    availablePalettes.push(Array.from({ length: Math.min(3, materials.length) }, () => {
      const index = Math.floor(random() * pool.length);
      return pool.splice(index, 1)[0].stone;
    }));
  }

  const previous = paletteKey(current);
  for (let attempt = 0; attempt < 6; attempt++) {
    const palette = choosePalette(availablePalettes, previous, random);
    const design = arrangeStones(palette, count, random);
    if (design.length !== current.length || design.some((stone, index) => !sameMaterial(stone, current[index]))) {
      return design;
    }
  }

  // Even a constant random source must produce a change if another material exists.
  const replacements = materials.filter(({ stone }) => !sameMaterial(stone, current[0]));
  if (replacements.length === 0) return current;
  const design = [...current];
  design[0] = replacements[Math.floor(random() * replacements.length)].stone;
  return design;
}

function arrangeStones(palette: readonly Stone[], count: number, random: () => number) {
  const layout = layouts[Math.floor(random() * layouts.length)];
  const halfLength = layout.mirrored ? Math.ceil(count / 2) : count;
  let totalWeight = 0;
  const blocks = layout.blocks.map(([material, weight]) => {
    totalWeight += weight * (0.5 + random());
    return { stone: palette[material % palette.length], end: totalWeight };
  });
  return Array.from({ length: count }, (_, index) => {
    const offset = layout.mirrored ? Math.min(index, count - 1 - index) : index;
    const position = (offset + 0.5) * totalWeight / halfLength;
    return blocks.find(({ end }) => position < end)!.stone;
  });
}

export function createPreviewBracelet(catalog: readonly StoneMaterial[], random = Math.random, previous = "") {
  const options = [...compatiblePalettes(catalog, 10), ...compatiblePalettes(catalog, 8)];
  if (!options.length) return [logoPlates.chica, ...createStoneDesign(catalog, 20, random)] as const;

  const palette = choosePalette(options, previous, random);
  // A very short accent block can disappear when rounded to whole stones.
  const stones = arrangeStones(palette, 20, random);
  const complete = new Set(stones).size === palette.length;
  return [logoPlates.chica, ...(complete ? stones : arrangeStones(palette, 20, () => 0.5))] as const;
}
