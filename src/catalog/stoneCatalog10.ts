import type { Stone } from "../domain/replaceLogoPlate";
import { matteBlackAgateName } from "../domain/stoneFinish";

// The names and size come from the owner's two catalog photos. Colors are illustrative.
const variants = [
  [matteBlackAgateName, "#27262a"],
  ["Ágata amarilla", "#d6b43c"],
  ["Ágata azul", "#3c63ab"],
  ["Ágata blanca (Dragon Vein)", "#e3ded6"],
  ["Ágata rosa", "#cd7a99"],
  ["Ágata verde", "#4b8a5b"],
  ["Ágata naranja (Dragon Vein)", "#c86c34"],
  ["Ágata amarillo miel", "#b88829"],
  ["Ágata Mixed", "#986c72"],
  ["Ágata café (Dragon Vein)", "#785142"],
  ["Jaspe dálmata", "#c1aa8a"],
  ["Cornalina", "#ae4726"],
  ["Rodonita", "#a95e73"],
  ["Hematita gris plateada", "#777982"],
  ["Hematita azul", "#34497f"],
  ["Hematita púrpura", "#624779"],
  ["Obsidiana", "#24252b"],
  ["Piedra volcánica", "#393735"],
  ["Aventurina verde oscuro", "#34554a"],
  ["Aventurina verde claro", "#8aab82"],
  ["Aventurina azul marino", "#294263"],
  ["Aventurina café/naranja", "#a5633e"],
  ["Perlin Tourmaline", "#52545a"],
] as const;

interface CatalogStoneMaterial {
  readonly stone: Stone;
  readonly color: string;
}

export const stoneCatalog10: readonly CatalogStoneMaterial[] = variants.map(([name, color]) => ({
  stone: name === matteBlackAgateName
    ? { kind: "stone", name, diameterMm: 10, finish: "matte" }
    : { kind: "stone", name, diameterMm: 10 },
  color,
}));
