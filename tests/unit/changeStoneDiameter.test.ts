import { expect, it } from "vitest";
import { changeStoneDiameter } from "../../src/domain/changeStoneDiameter";
import type { LogoPlate, Stone } from "../../src/domain/replaceLogoPlate";

const forest: Stone = { kind: "stone", name: "Verde bosque", diameterMm: 8 };
const terracotta: Stone = { ...forest, name: "Terracota" };
const plate: LogoPlate = { kind: "logo-plate", name: "A", dimensionsMm: [12, 8, 2] };

it("changes every stone in place in the sequence and preserves the plate", () => {
  const original = [forest, plate, terracotta];
  const wider = changeStoneDiameter(original, 8, 10);
  expect(wider.status).toBe("changed");
  if (wider.status !== "changed") throw new Error("Expected a diameter change");

  expect(wider.diameterMm).toBe(10);
  expect(wider.pieces).toEqual([{ ...forest, diameterMm: 10 }, plate, { ...terracotta, diameterMm: 10 }]);
  expect(wider.pieces[1]).toBe(plate);
  expect(changeStoneDiameter(wider.pieces, 10, 8)).toEqual({
    status: "changed", diameterMm: 8, pieces: original,
  });
  expect(forest.diameterMm).toBe(8);
});

it("rejects unsupported diameters and treats the active diameter as unchanged", () => {
  expect(changeStoneDiameter([forest, plate], 8, 9)).toEqual({ status: "invalid-diameter" });
  expect(changeStoneDiameter([forest, plate], 8, 8)).toEqual({ status: "unchanged" });
});
