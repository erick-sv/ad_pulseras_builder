import { describe, expect, it } from "vitest";
import type { LogoPlate, Stone } from "../../src/domain/replaceLogoPlate";
import { swapStones } from "../../src/domain/swapStones";

const first: Stone = { kind: "stone", name: "Green", diameterMm: 8 };
const last: Stone = { kind: "stone", name: "Terracotta", diameterMm: 8 };
const plate: LogoPlate = { kind: "logo-plate", name: "A", dimensionsMm: [12, 8, 2] };

describe("swapStones", () => {
  it("interchanges only the two stones and leaves the source unchanged", () => {
    const pieces = [first, plate, last] as const;
    expect(swapStones(pieces, 0, 2)).toEqual({ status: "swapped", pieces: [last, plate, first] });
    expect(pieces[0]).toBe(first);
  });

  it.each([1, 3])("rejects destination %i when it is not a stone", (index) => {
    expect(swapStones([first, plate, last], 0, index)).toEqual({ status: "invalid-stone" });
  });

  it("rejects different diameters", () => {
    expect(swapStones([first, plate, { ...last, diameterMm: 10 }], 0, 2))
      .toEqual({ status: "different-diameter" });
  });

  it("ignores a drop on the starting position", () => {
    expect(swapStones([first, plate, last], 0, 0)).toEqual({ status: "unchanged" });
  });
});
