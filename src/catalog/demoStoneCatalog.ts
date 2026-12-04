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

const demoStoneCatalog10 = [
  { ...demoStoneCatalog[0], stone: { ...demoStoneCatalog[0].stone, diameterMm: 10 } },
  { ...demoStoneCatalog[1], stone: { ...demoStoneCatalog[1].stone, diameterMm: 10 } },
] as const satisfies readonly [DemoStoneMaterial, DemoStoneMaterial];

export function demoStoneMaterialsFor(
  diameter: Stone["diameterMm"],
): readonly [DemoStoneMaterial, DemoStoneMaterial] {
  return diameter === 10 ? demoStoneCatalog10 : demoStoneCatalog;
}
