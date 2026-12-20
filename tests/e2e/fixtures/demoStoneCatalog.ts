import type { Stone } from "../../../src/domain/replaceLogoPlate";

interface DemoStoneMaterial {
  readonly stone: Stone;
  readonly color: string;
  readonly textureUrl: string;
  readonly roughness: number;
}

type DemoCatalog = readonly [DemoStoneMaterial, DemoStoneMaterial, ...DemoStoneMaterial[]];

export const demoStoneCatalog = [
  { stone: { kind: "stone", name: "Jade", diameterMm: 8 }, color: "#51635c", textureUrl: "tests/e2e/fixtures/textures/jade.webp", roughness: 0.26 },
  { stone: { kind: "stone", name: "Jaspe rojo", diameterMm: 8 }, color: "#a04b39", textureUrl: "tests/e2e/fixtures/textures/jaspe-rojo.webp", roughness: 0.34 },
  { stone: { kind: "stone", name: "Lapislázuli", diameterMm: 8 }, color: "#263f88", textureUrl: "tests/e2e/fixtures/textures/lapislazuli.webp", roughness: 0.32 },
  { stone: { kind: "stone", name: "Ojo de tigre", diameterMm: 8 }, color: "#99723a", textureUrl: "tests/e2e/fixtures/textures/ojo-de-tigre.webp", roughness: 0.23 },
  { stone: { kind: "stone", name: "Piedra luna", diameterMm: 8 }, color: "#c4c9d1", textureUrl: "tests/e2e/fixtures/textures/piedra-luna.webp", roughness: 0.28 },
  { stone: { kind: "stone", name: "Cuarzo rosa", diameterMm: 8 }, color: "#d99cad", textureUrl: "tests/e2e/fixtures/textures/cuarzo-rosa.webp", roughness: 0.25 },
  { stone: { kind: "stone", name: "Ónix", diameterMm: 8 }, color: "#24262c", textureUrl: "tests/e2e/fixtures/textures/onix.webp", roughness: 0.19 },
  { stone: { kind: "stone", name: "Amatista", diameterMm: 8 }, color: "#8758ac", textureUrl: "tests/e2e/fixtures/textures/amatista.webp", roughness: 0.24 },
  { stone: { kind: "stone", name: "Granate", diameterMm: 8 }, color: "#742036", textureUrl: "tests/e2e/fixtures/textures/granate.webp", roughness: 0.22 },
] as const satisfies DemoCatalog;

function toTenMillimeters(material: DemoStoneMaterial): DemoStoneMaterial {
  return { ...material, stone: { ...material.stone, diameterMm: 10 } };
}

const [first, second, ...remaining] = demoStoneCatalog;
const demoStoneCatalog10: DemoCatalog = [
  toTenMillimeters(first),
  toTenMillimeters(second),
  ...remaining.map(toTenMillimeters),
];

export const testStoneCatalog = [...demoStoneCatalog, ...demoStoneCatalog10];

type DemoStoneName = (typeof demoStoneCatalog)[number]["stone"]["name"];

export function demoStoneByName(name: DemoStoneName, diameter: Stone["diameterMm"]): Stone {
  const material = testStoneCatalog.find(({ stone }) => stone.name === name && stone.diameterMm === diameter);
  if (!material) throw new Error(`Missing demo stone: ${name}`);
  return material.stone;
}
