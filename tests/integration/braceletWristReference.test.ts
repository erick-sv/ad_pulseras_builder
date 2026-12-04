import { describe, expect, it } from "vitest";
import { createBraceletStore } from "../../src/application/braceletStore";
import type { Stone } from "../../src/domain/replaceLogoPlate";

const stone: Stone = { kind: "stone", name: "Verde bosque", diameterMm: 8 };

describe("loadWristReference", () => {
  it.each([
    { wrist: 15, count: 21, diameter: 8, name: "Placa chica", dimensions: [9, 7.25, 5.25] },
    { wrist: 20, count: 19, diameter: 10, name: "Placa grande", dimensions: [17, 7, 6] },
  ] as const)("loads the measured $wrist cm build", ({ wrist, count, diameter, name, dimensions }) => {
    const store = createBraceletStore([stone]);
    store.getState().selectStone(0);
    store.getState().setWristSize(wrist);
    store.getState().loadWristReference({ ...stone, diameterMm: diameter });

    const state = store.getState();
    expect(state.wristSizeCm).toBe(wrist);
    expect(state.selectedStoneIndex).toBeNull();
    expect(state.pieces[0]).toEqual({ kind: "logo-plate", name, dimensionsMm: dimensions });
    expect(state.pieces.slice(1)).toEqual(Array.from({ length: count }, () => ({
      ...stone, diameterMm: diameter,
    })));
  });

  it("leaves the previous build intact when no sample or compatible material exists", () => {
    const original = [stone];
    const store = createBraceletStore(original);
    store.getState().setWristSize(13);
    store.getState().loadWristReference(stone);
    expect(store.getState().pieces).toBe(original);

    store.getState().setWristSize(20);
    store.getState().loadWristReference(stone);
    expect(store.getState().pieces).toBe(original);
  });
});
