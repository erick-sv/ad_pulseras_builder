import { describe, expect, it } from "vitest";
import { createBraceletStore } from "../../src/application/braceletStore";
import type { LogoPlate, Stone } from "../../src/domain/replaceLogoPlate";

const initialPlate: LogoPlate = { kind: "logo-plate", name: "A", dimensionsMm: [12, 8, 2] };
const replacement: LogoPlate = { ...initialPlate, name: "B" };

describe("braceletStore", () => {
  it("publishes the accepted replacement", () => {
    const store = createBraceletStore([initialPlate]);

    store.getState().replacePlate(replacement);

    expect(store.getState().pieces).toEqual([replacement]);
    expect(store.getState().replacementStatus).toBe("replaced");
  });

  it("preserves the last accepted pieces when a later replacement is rejected", () => {
    const store = createBraceletStore([initialPlate]);
    store.getState().replacePlate(replacement);
    const accepted = store.getState().pieces;

    store.getState().replacePlate({ ...initialPlate, dimensionsMm: [13, 8, 2] });

    expect(store.getState().pieces).toBe(accepted);
    expect(store.getState().replacementStatus).toBe("different-dimensions");
  });
});

describe("stone replacement in braceletStore", () => {
  const original: Stone = { kind: "stone", name: "Green", diameterMm: 8 };
  const next: Stone = { kind: "stone", name: "Terracotta", diameterMm: 8 };

  it("updates only the selected position and retains it after a rejected edit", () => {
    const store = createBraceletStore([original, initialPlate, original]);

    store.getState().replaceStone(2, next);

    const accepted = store.getState().pieces;
    expect(accepted).toHaveLength(3);
    expect(accepted[0]).toBe(original);
    expect(accepted[1]).toBe(initialPlate);
    expect(accepted[2]).toBe(next);
    expect(store.getState().stoneReplacementStatus).toBe("replaced");

    store.getState().replaceStone(2, { ...next, diameterMm: 10 });
    expect(store.getState().pieces).toBe(accepted);
    expect(store.getState().stoneReplacementStatus).toBe("different-diameter");
  });
});

describe("stone diameter in braceletStore", () => {
  const forest: Stone = { kind: "stone", name: "Verde bosque", diameterMm: 8 };

  it("clears both history stacks only on an effective change and retains selection and size", () => {
    const store = createBraceletStore([forest, initialPlate]);
    store.getState().setWristSize(15);
    store.getState().addStone(forest);
    store.getState().addStone(forest);
    store.getState().undoStoneEdit();
    const before = store.getState();
    expect(before.stoneHistory.undo).toHaveLength(1);
    expect(before.stoneHistory.redo).toHaveLength(1);

    before.setStoneDiameter(9);
    before.setStoneDiameter(8);
    expect(store.getState()).toBe(before);

    const observed: number[] = [];
    store.subscribe((state) => {
      observed.push(state.stoneDiameterMm);
      expect(state.pieces).toEqual([
        { ...forest, diameterMm: 10 }, initialPlate, { ...forest, diameterMm: 10 },
      ]);
      expect(state.stoneHistory).toEqual({ undo: [], redo: [] });
    });
    before.setStoneDiameter(10);
    expect(observed).toEqual([10]);
    expect(store.getState().selectedStoneIndex).toBe(2);
    expect(store.getState().wristSizeCm).toBe(15);
  });

  it("updates the active diameter for the next insertion when the bracelet has only a plate", () => {
    const store = createBraceletStore([forest, initialPlate]);
    store.getState().selectStone(0);
    store.getState().removeSelectedStone();
    const plateOnly = store.getState().pieces;
    store.getState().setStoneDiameter(10);

    expect(store.getState().pieces).toBe(plateOnly);
    expect(store.getState().stoneHistory).toEqual({ undo: [], redo: [] });
    store.getState().addStone(forest);
    expect(store.getState().stoneCountStatus).toBe("different-diameter");
    store.getState().addStone({ ...forest, diameterMm: 10 });
    expect(store.getState().pieces).toEqual([initialPlate, { ...forest, diameterMm: 10 }]);
  });
});
