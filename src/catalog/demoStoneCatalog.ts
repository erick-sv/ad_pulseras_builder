import type { Stone } from "../domain/replaceLogoPlate";

interface DemoStoneMaterial {
  readonly stone: Stone;
  readonly color: string;
}

type DemoCatalog = readonly [DemoStoneMaterial, DemoStoneMaterial, ...DemoStoneMaterial[]];

export const demoStoneCatalog = [
  { stone: { kind: "stone", name: "Verde bosque", diameterMm: 8 }, color: "#51635c" },
  { stone: { kind: "stone", name: "Terracota", diameterMm: 8 }, color: "#a04b39" },
  { stone: { kind: "stone", name: "Azul noche", diameterMm: 8 }, color: "#334e71" },
  { stone: { kind: "stone", name: "Arena", diameterMm: 8 }, color: "#bc9a72" },
  { stone: { kind: "stone", name: "Gris grafito", diameterMm: 8 }, color: "#53535d" },
  { stone: { kind: "stone", name: "Marfil", diameterMm: 8 }, color: "#e8dbc0" },
] as const satisfies DemoCatalog;

export const demoStoneColors = Object.fromEntries(
  demoStoneCatalog.map(({ stone, color }) => [stone.name, color]),
);

function toTenMillimeters({ stone, color }: DemoStoneMaterial): DemoStoneMaterial {
  return { stone: { ...stone, diameterMm: 10 }, color };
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
