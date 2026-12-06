import { describe, expect, it } from "vitest";
import { createBraceletStore } from "../../src/application/braceletStore";
import type { LogoPlate, Stone } from "../../src/domain/replaceLogoPlate";

const plate: LogoPlate = { kind: "logo-plate", name: "Placa", dimensionsMm: [9, 7.25, 5.25] };
const green: Stone = { kind: "stone", name: "Verde bosque", diameterMm: 10 };
const terracotta: Stone = { ...green, name: "Terracota" };

describe("demo stone count edits", () => {
  it("adds a stone, selects it and removes only the selected stone", () => {
    const store = createBraceletStore([plate, green]);

    store.getState().addStone(terracotta);
    expect(store.getState().pieces).toEqual([plate, green, terracotta]);
    expect(store.getState().selectedStoneIndex).toBe(2);

    store.getState().removeSelectedStone();
    expect(store.getState().pieces).toEqual([plate, green]);
    expect(store.getState().pieces[0]).toBe(plate);
    expect(store.getState().selectedStoneIndex).toBeNull();
  });

  it("rejects a different diameter even after removing the last stone", () => {
    const store = createBraceletStore([green, plate]);
    store.getState().selectStone(0);
    store.getState().removeSelectedStone();

    const pieces = store.getState().pieces;
    expect(pieces).toEqual([plate]);
    store.getState().addStone({ ...terracotta, diameterMm: 8 });
    expect(store.getState().pieces).toBe(pieces);
    expect(store.getState().stoneCountStatus).toBe("different-diameter");

    store.getState().addStone(terracotta);
    expect(store.getState().pieces).toEqual([plate, terracotta]);
  });

  it("preserves all pieces when no stone is selected", () => {
    const initial = [plate, green];
    const store = createBraceletStore(initial);

    store.getState().removeSelectedStone();
    expect(store.getState().pieces).toBe(initial);
    expect(store.getState().stoneCountStatus).toBe("invalid-stone");
  });
  it("inserts around the selection and selects the new stone", () => {
    const initial = [plate, green, green];
    const store = createBraceletStore(initial);
    store.getState().selectStone(1);

    store.getState().addStone(terracotta, "before");
    expect(store.getState().pieces).toEqual([plate, terracotta, green, green]);
    expect(store.getState().selectedStoneIndex).toBe(1);

    const newMaterial: Stone = { ...green, name: "Sand" };
    store.getState().addStone(newMaterial, "after");
    expect(store.getState().pieces).toEqual([plate, terracotta, newMaterial, green, green]);
    expect(store.getState().selectedStoneIndex).toBe(2);
    expect(store.getState().pieces[0]).toBe(plate);
    expect(initial).toEqual([plate, green, green]);
  });

  it("rejects relative insertion without a selection", () => {
    const initial = [plate, green];
    const store = createBraceletStore(initial);
    store.getState().addStone(terracotta, "before");
    expect(store.getState().pieces).toBe(initial);
    expect(store.getState().stoneCountStatus).toBe("invalid-stone");
  });
});

describe("stone edit history", () => {
  it("restores the pieces and selections before and after insertion and removal", () => {
    const initial = [plate, green];
    const store = createBraceletStore(initial);
    store.getState().selectStone(1);
    store.getState().addStone(terracotta, "before");
    store.getState().removeSelectedStone();

    store.getState().undoStoneEdit();
    expect(store.getState().pieces).toEqual([plate, terracotta, green]);
    expect(store.getState().selectedStoneIndex).toBe(1);
    store.getState().undoStoneEdit();
    expect(store.getState().pieces).toBe(initial);
    expect(store.getState().selectedStoneIndex).toBe(1);

    store.getState().redoStoneEdit();
    expect(store.getState().pieces).toEqual([plate, terracotta, green]);
    expect(store.getState().selectedStoneIndex).toBe(1);
    store.getState().redoStoneEdit();
    expect(store.getState().pieces).toEqual(initial);
    expect(store.getState().selectedStoneIndex).toBeNull();
  });

  it("discards redo on a new edit and protects unrelated material changes from undo", () => {
    const store = createBraceletStore([plate, green]);
    store.getState().addStone(terracotta);
    store.getState().undoStoneEdit();
    store.getState().addStone(green);
    expect(store.getState().stoneHistory.redo).toHaveLength(0);

    store.getState().replaceStone(1, terracotta);
    const edited = store.getState().pieces;
    expect(store.getState().stoneHistory.undo).toHaveLength(0);
    store.getState().undoStoneEdit();
    expect(store.getState().pieces).toBe(edited);
  });
});
