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
