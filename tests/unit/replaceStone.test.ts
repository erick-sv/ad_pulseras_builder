import { describe, expect, it } from "vitest";
import type { LogoPlate, Stone } from "../../src/domain/replaceLogoPlate";
import { replaceStone } from "../../src/domain/replaceStone";

const stone: Stone = { kind: "stone", name: "Green", diameterMm: 8 };
const replacement: Stone = { ...stone, name: "Terracotta" };
const plate: LogoPlate = { kind: "logo-plate", name: "A", dimensionsMm: [12, 8, 2] };

describe("replaceStone", () => {
  it("replaces just the selected stone without modifying the input", () => {
    const pieces = [stone, plate, stone] as const;

    expect(replaceStone(pieces, 2, replacement)).toEqual({
      status: "replaced",
      pieces: [stone, plate, replacement],
    });
    expect(pieces[2]).toBe(stone);
  });

  it.each([-1, 1, 3])("rejects index %i because it does not identify a stone", (index) => {
    expect(replaceStone([stone, plate, stone], index, replacement)).toEqual({
      status: "invalid-stone",
    });
  });

  it("rejects a different diameter", () => {
    expect(replaceStone([stone, plate, stone], 0, { ...replacement, diameterMm: 10 })).toEqual({
      status: "different-diameter",
    });
  });

  it("rejects a matte finish on red jasper without changing the design (DT-007)", () => {
    const jade: Stone = { ...stone, name: "Jade" };
    const pieces = [jade, plate, jade] as const;
    const matteJasper: Stone = { ...jade, name: "Jaspe rojo", finish: "matte" };

    expect(replaceStone(pieces, 0, matteJasper)).toEqual({ status: "incompatible-finish" });
    expect(pieces).toEqual([jade, plate, jade]);
    expect(jade).not.toHaveProperty("finish");
  });
});
