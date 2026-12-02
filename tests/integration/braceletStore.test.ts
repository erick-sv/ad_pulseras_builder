import { describe, expect, it } from "vitest";
import { createBraceletStore } from "../../src/application/braceletStore";
import type { LogoPlate } from "../../src/domain/replaceLogoPlate";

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
