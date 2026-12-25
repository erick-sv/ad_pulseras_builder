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

// Each block reserves one stone. The weight distributes the remaining stones.
const layouts = [
  { kind: "mirror", blocks: [[2, 0], [0, 3], [1, 2], [0, 2], [2, 0], [1, 1]] },
  { kind: "gradient", blocks: [[0, 3], [1, 3], [2, 3]] },
  { kind: "accent", blocks: [[2, 0], [0, 4], [1, 2], [0, 2]] },
  { kind: "blocks", blocks: [[0, 3], [2, 0], [0, 1], [1, 3], [0, 2], [2, 0], [1, 2], [0, 3]] },
] as const;

function luminance({ color }: StoneMaterial) {
  const channel = (start: number) => {
    const value = parseInt(color.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function sameMaterial(stone: Stone, other?: Stone) {
  return stone.name === other?.name && stone.finish === other.finish;
}

function compatiblePalettes(catalog: readonly StoneMaterial[], diameter: 8 | 10) {
  const byName = new Map(catalog.filter(({ stone }) => stone.diameterMm === diameter)
    .map((item) => [item.stone.name, item]));
  return palettes[diameter].map((names) => names.flatMap((name) => {
    const item = byName.get(name);
    return item ? [item] : [];
  })).filter((palette) => palette.length === 3);
}

export function paletteKey(stones: readonly Stone[]) {
  return JSON.stringify([...new Set(stones.map((stone) => [stone.diameterMm, stone.name].join(":")))].sort());
}

function choosePalette(options: StoneMaterial[][], previous: string, random: () => number) {
  const alternatives = options.filter((palette) => paletteKey(palette.map(({ stone }) => stone)) !== previous);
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
      return pool.splice(index, 1)[0];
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

function arrangeStones(palette: readonly StoneMaterial[], count: number, random: () => number) {
  const layout = layouts[Math.floor(random() * layouts.length)];
  const ordered = [...palette];
  if (layout.kind === "gradient") {
    ordered.sort((a, b) => luminance(a) - luminance(b));
    if (random() < 0.5) ordered.reverse();
  } else if (layout.kind === "accent") {
    // Put the most metallic material next to the plate on both sides.
    ordered.sort((a, b) => (a.metalness ?? 0) - (b.metalness ?? 0));
  }

  const mirrored = layout.kind !== "blocks";
  const length = mirrored ? Math.ceil(count / 2) : count;
  if (length < layout.blocks.length) {
    return Array.from({ length: count }, (_, index) => {
      const offset = mirrored && length >= ordered.length ? Math.min(index, count - 1 - index) : index;
      return ordered[offset % ordered.length].stone;
    });
  }

  const extra = length - layout.blocks.length;
  const weights = layout.blocks.map(([, weight]) => weight * (0.5 + random()));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let cumulative = 0;
  const row: Stone[] = [];
  layout.blocks.forEach(([index], block) => {
    cumulative += weights[block];
    const end = block + 1 + Math.round(extra * cumulative / total);
    while (row.length < end) row.push(ordered[index % ordered.length].stone);
  });
  // For odd counts the stone opposite the plate belongs to both halves.
  return mirrored ? [...row, ...row.slice(0, Math.floor(count / 2)).reverse()] : row;
}

// Interpretations of Heriberto’s color references, not verified originals.
// Each sequence starts beside the plate and ends opposite it.
function inspiredHalves(catalog: readonly StoneMaterial[]) {
  const byName = new Map(catalog.filter(({ stone }) => stone.diameterMm === 8)
    .map((item) => [item.stone.name, item]));
  const black = byName.get("Piedra volcánica");
  const gold = byName.get("Hematita dorada");
  const purple = byName.get("Sugilita morada");
  const white = byName.get("Ágata blanca");
  const blue = byName.get("Jade azul");
  const halves: StoneMaterial[][] = [];
  if (black && gold) {
    halves.push([gold, black, black, black, gold, black, black, black, black, black]);
  }
  if (purple && white && blue) {
    halves.push([purple, purple, white, blue, blue, blue, white, purple, purple, purple]);
  }
  return halves;
}

export function createPreviewBracelet(catalog: readonly StoneMaterial[], random = Math.random, previous = "") {
  const halves = inspiredHalves(catalog);
  const options = [...compatiblePalettes(catalog, 10), ...compatiblePalettes(catalog, 8), ...halves];
  if (!options.length) return [logoPlates.chica, ...createStoneDesign(catalog, 20, random)] as const;

  const palette = choosePalette(options, previous, random);
  const stones = halves.includes(palette)
    ? [...palette, ...[...palette].reverse()].map(({ stone }) => stone)
    : arrangeStones(palette, 20, random);
  return [logoPlates.chica, ...stones] as const;
}
