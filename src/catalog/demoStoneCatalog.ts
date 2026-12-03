import type { Stone } from "../domain/replaceLogoPlate";

interface DemoStoneMaterial {
  readonly stone: Stone;
  readonly color: string;
}

export const demoStoneCatalog = [
  { stone: { kind: "stone", name: "Verde bosque", diameterMm: 8 }, color: "#51635c" },
  { stone: { kind: "stone", name: "Terracota", diameterMm: 8 }, color: "#a04b39" },
] as const satisfies readonly [DemoStoneMaterial, DemoStoneMaterial];

export const demoStoneColors = Object.fromEntries(
  demoStoneCatalog.map(({ stone, color }) => [stone.name, color]),
);
