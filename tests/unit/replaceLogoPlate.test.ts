import { describe, expect, it } from "vitest";
import { replaceLogoPlate, type LogoPlate, type Stone } from "../../src/domain/replaceLogoPlate";

const stone: Stone = { kind: "stone", name: "Demo stone", diameterMm: 8 };
const initialPlate: LogoPlate = { kind: "logo-plate", name: "A", dimensionsMm: [12, 8, 2] };
const replacement: LogoPlate = { ...initialPlate, name: "B" };

describe("replaceLogoPlate", () => {
  it("replaces the only plate in place without changing the original pieces", () => {
    const original = [stone, initialPlate, stone] as const;

    expect(replaceLogoPlate(original, replacement)).toEqual({
      status: "replaced", pieces: [stone, replacement, stone],
    });
    expect(original[1]).toBe(initialPlate);
  });

  it.each([{ pieces: [stone] }, { pieces: [initialPlate, initialPlate] }])(
    "rejects an input that does not have exactly one plate",
    ({ pieces }) => {
      expect(replaceLogoPlate(pieces, replacement)).toEqual({ status: "invalid-plate-count" });
    },
  );

  it("rejects a replacement with different dimensions", () => {
    expect(replaceLogoPlate([initialPlate], { ...replacement, dimensionsMm: [13, 8, 2] }))
      .toEqual({ status: "different-dimensions" });
  });
});
