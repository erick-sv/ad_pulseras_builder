import { describe, expect, it } from "vitest";
import { createBraceletStore } from "../../src/application/braceletStore";
import type { BraceletPiece } from "../../src/domain/replaceLogoPlate";

const pieces: readonly BraceletPiece[] = [
  { kind: "stone", name: "Verde bosque", diameterMm: 8 },
  { kind: "logo-plate", name: "Placa", dimensionsMm: [12, 8, 2] },
];

describe("wrist size selection (DR-002)", () => {
  it("starts without a size and preserves the pieces and selected stone on edits", () => {
    const store = createBraceletStore(pieces);
    expect(store.getState().wristSizeCm).toBeNull();
    store.getState().selectStone(0);

    for (const size of [13, 14, 15, 16, 17, 18, 19, 20, 21, 22]) {
      store.getState().setWristSize(size);
      expect(store.getState().wristSizeCm).toBe(size);
      expect(store.getState().pieces).toBe(pieces);
      expect(store.getState().selectedStoneIndex).toBe(0);
    }
  });

  it.each([12, 13.5, 23, NaN])("rejects %s cm and retains the previous size", (invalidSize) => {
    const store = createBraceletStore(pieces);
    store.getState().setWristSize(18);
    store.getState().setWristSize(invalidSize);

    expect(store.getState().wristSizeCm).toBe(18);
    expect(store.getState().pieces).toBe(pieces);
  });
});
