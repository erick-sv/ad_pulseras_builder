import type { Stone } from "../domain/replaceLogoPlate";

interface DemoStoneMaterial {
  readonly stone: Stone;
  readonly color: string;
  readonly textureUrl?: string;
  readonly roughness?: number;
}

type DemoCatalog = readonly [DemoStoneMaterial, DemoStoneMaterial, ...DemoStoneMaterial[]];

export const demoStoneCatalog = [
  { stone: { kind: "stone", name: "Verde bosque", diameterMm: 8 }, color: "#51635c" },
  { stone: { kind: "stone", name: "Terracota", diameterMm: 8 }, color: "#a04b39" },
  { stone: { kind: "stone", name: "Azul noche", diameterMm: 8 }, color: "#334e71" },
  { stone: { kind: "stone", name: "Arena", diameterMm: 8 }, color: "#bc9a72" },
  { stone: { kind: "stone", name: "Gris grafito", diameterMm: 8 }, color: "#53535d" },
  { stone: { kind: "stone", name: "Marfil", diameterMm: 8 }, color: "#e8dbc0" },
  { stone: { kind: "stone", name: "Ónix", diameterMm: 8 }, color: "#24262c", textureUrl: "assets/textures/onix.webp", roughness: 0.26 },
  { stone: { kind: "stone", name: "Amatista", diameterMm: 8 }, color: "#8758ac", textureUrl: "assets/textures/amatista.webp", roughness: 0.32 },
  { stone: { kind: "stone", name: "Granate", diameterMm: 8 }, color: "#742036", textureUrl: "assets/textures/granate.webp", roughness: 0.28 },
] as const satisfies DemoCatalog;

export const demoStoneColors = Object.fromEntries(
  demoStoneCatalog.map(({ stone, color }) => [stone.name, color]),
);

export const demoStoneSurfaces = Object.fromEntries(
  (demoStoneCatalog as DemoCatalog).flatMap(({ stone, textureUrl, roughness }) =>
    textureUrl && roughness !== undefined
      ? [[stone.name, { url: import.meta.env.BASE_URL + textureUrl, roughness }] as const]
      : [],
  ),
);

export function demoStoneSwatch(name: string, color: string) {
  const surface = demoStoneSurfaces[name];
  return { backgroundColor: color, backgroundImage: surface ? `url("${surface.url}")` : undefined };
}

function toTenMillimeters(material: DemoStoneMaterial): DemoStoneMaterial {
  return { ...material, stone: { ...material.stone, diameterMm: 10 } };
}

const [first, second, ...remaining] = demoStoneCatalog;
const demoStoneCatalog10: DemoCatalog = [
  toTenMillimeters(first),
  toTenMillimeters(second),
  ...remaining.map(toTenMillimeters),
];

export function demoStoneMaterialsFor(diameter: Stone["diameterMm"]): DemoCatalog {
  return diameter === 10 ? demoStoneCatalog10 : demoStoneCatalog;
}
