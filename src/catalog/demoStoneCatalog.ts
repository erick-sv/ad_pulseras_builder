import type { Stone } from "../domain/replaceLogoPlate";

interface DemoStoneMaterial {
  readonly stone: Stone;
  readonly color: string;
  readonly textureUrl: string;
  readonly roughness: number;
}

type DemoCatalog = readonly [DemoStoneMaterial, DemoStoneMaterial, ...DemoStoneMaterial[]];

export const demoStoneCatalog = [
  { stone: { kind: "stone", name: "Jade", diameterMm: 8 }, color: "#51635c", textureUrl: "assets/textures/jade.webp", roughness: 0.32 },
  { stone: { kind: "stone", name: "Jaspe rojo", diameterMm: 8 }, color: "#a04b39", textureUrl: "assets/textures/jaspe-rojo.webp", roughness: 0.38 },
  { stone: { kind: "stone", name: "Lapislázuli", diameterMm: 8 }, color: "#263f88", textureUrl: "assets/textures/lapislazuli.webp", roughness: 0.36 },
  { stone: { kind: "stone", name: "Ojo de tigre", diameterMm: 8 }, color: "#99723a", textureUrl: "assets/textures/ojo-de-tigre.webp", roughness: 0.29 },
  { stone: { kind: "stone", name: "Piedra luna", diameterMm: 8 }, color: "#c4c9d1", textureUrl: "assets/textures/piedra-luna.webp", roughness: 0.30 },
  { stone: { kind: "stone", name: "Cuarzo rosa", diameterMm: 8 }, color: "#d99cad", textureUrl: "assets/textures/cuarzo-rosa.webp", roughness: 0.32 },
  { stone: { kind: "stone", name: "Ónix", diameterMm: 8 }, color: "#24262c", textureUrl: "assets/textures/onix.webp", roughness: 0.26 },
  { stone: { kind: "stone", name: "Amatista", diameterMm: 8 }, color: "#8758ac", textureUrl: "assets/textures/amatista.webp", roughness: 0.32 },
  { stone: { kind: "stone", name: "Granate", diameterMm: 8 }, color: "#742036", textureUrl: "assets/textures/granate.webp", roughness: 0.28 },
] as const satisfies DemoCatalog;

export const demoStoneColors = Object.fromEntries(
  demoStoneCatalog.map(({ stone, color }) => [stone.name, color]),
);

export const demoStoneSurfaces = Object.fromEntries(
  demoStoneCatalog.map(({ stone, textureUrl, roughness }) =>
    [stone.name, { url: import.meta.env.BASE_URL + textureUrl, roughness }] as const,
  ),
);

export function demoStoneHasFinishOptions(stone: Stone) {
  return stone.name === "Jade";
}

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

type DemoStoneName = (typeof demoStoneCatalog)[number]["stone"]["name"];

export function demoStoneByName(name: DemoStoneName, diameter: Stone["diameterMm"]): Stone {
  const material = demoStoneMaterialsFor(diameter).find(({ stone }) => stone.name === name);
  if (!material) throw new Error(`Missing demo stone: ${name}`);
  return material.stone;
}
