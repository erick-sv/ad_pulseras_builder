import { describe, expect, it } from "vitest";
import { applyStonePattern } from "../../src/domain/applyStonePattern";
import type { LogoPlate, Stone } from "../../src/domain/replaceLogoPlate";

const green: Stone = { kind: "stone", name: "Green", diameterMm: 8 };
const terracotta: Stone = { ...green, name: "Terracotta" };
const plate: LogoPlate = { kind: "logo-plate", name: "Plate", dimensionsMm: [12, 8, 2] };

describe("applyStonePattern", () => {
  it("applies a uniform material and leaves the plate and input intact", () => {
    const pieces = [green, plate, green] as const;

    expect(applyStonePattern(pieces, [terracotta])).toEqual({
      status: "applied", pieces: [terracotta, plate, terracotta],
    });
    expect(pieces[0]).toBe(green);
  });

  it("alternates only over stones and allows an incomplete final pair", () => {
    const result = applyStonePattern([terracotta, plate, green, terracotta], [green, terracotta]);

    expect(result).toEqual({ status: "applied", pieces: [green, plate, terracotta, green] });
    if (result.status === "applied") expect(result.pieces[1]).toBe(plate);
  });

  it("rejects a diameter mismatch without modifying any input piece", () => {
    const larger: Stone = { ...green, diameterMm: 10 };
    const pieces = [green, plate, larger] as const;

    expect(applyStonePattern(pieces, [terracotta])).toEqual({ status: "different-diameter" });
    expect(pieces).toEqual([green, plate, larger]);
  });

  it("requires exactly one plate", () => {
    expect(applyStonePattern([green], [terracotta])).toEqual({ status: "invalid-plate-count" });
  });

  it("requires a stone", () => {
    expect(applyStonePattern([plate], [terracotta])).toEqual({ status: "no-stones" });
  });
});
