import { expect, it } from "vitest";
import { createBraceletStore } from "../../src/application/braceletStore";
import type { LogoPlate, Stone } from "../../src/domain/replaceLogoPlate";

it("moves the selection with its stone and preserves it on rejected swaps", () => {
  const first: Stone = { kind: "stone", name: "Green", diameterMm: 8 };
  const last: Stone = { kind: "stone", name: "Terracotta", diameterMm: 8 };
  const plate: LogoPlate = { kind: "logo-plate", name: "A", dimensionsMm: [12, 8, 2] };
  const store = createBraceletStore([first, plate, last]);

  store.getState().selectStone(0);
  store.getState().swapStones(0, 2);
  const swapped = store.getState().pieces;
  expect(swapped).toEqual([last, plate, first]);
  expect(store.getState().selectedStoneIndex).toBe(2);

  store.getState().swapStones(2, 1);
  expect(store.getState().pieces).toBe(swapped);
  expect(store.getState().selectedStoneIndex).toBe(2);
});
