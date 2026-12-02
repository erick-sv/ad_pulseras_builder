import { describe, expect, it } from "vitest";
import { hasExactlyOneLogoPlate } from "../../src/domain/hasExactlyOneLogoPlate";

describe("DR-006: logo plate count", () => {
  const stone = { kind: "stone" };
  const plate = { kind: "logo-plate" };

  it("rejects a design without a logo plate (DT-005)", () => {
    expect(hasExactlyOneLogoPlate([stone])).toBe(false);
  });

  it("accepts exactly one logo plate among other components (DT-006)", () => {
    expect(hasExactlyOneLogoPlate([stone, plate, stone])).toBe(true);
  });

  it("rejects a design with two logo plates (DT-005)", () => {
    expect(hasExactlyOneLogoPlate([plate, stone, plate])).toBe(false);
  });
});
