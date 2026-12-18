import { describe, expect, it } from "vitest";
import { summarizeBracelet, validateBraceletComposition } from "../../src/domain/braceletSummary";
import { logoPlates, type BraceletPiece, type Stone } from "../../src/domain/replaceLogoPlate";
import { buildWristSizeReference, compareWristReference, findWristSizeReference } from "../../src/domain/wristSizeReferences";

const green: Stone = { kind: "stone", name: "Verde bosque", diameterMm: 8 };
const terracotta: Stone = { ...green, name: "Terracota" };

it("generates bracelets only for confirmed wrist and diameter combinations", () => {
  expect(buildWristSizeReference(15, green)).toEqual([logoPlates.chica, ...Array<Stone>(21).fill(green)]);
  const largeStone: Stone = { ...green, diameterMm: 10 };
  expect(buildWristSizeReference(20, largeStone)).toEqual([logoPlates.grande, ...Array<Stone>(19).fill(largeStone)]);
  expect(buildWristSizeReference(15, largeStone)).toBeUndefined();
  expect(buildWristSizeReference(20, green)).toBeUndefined();
  expect(buildWristSizeReference(16, green)).toBeUndefined();
});

describe("bracelet composition", () => {
  it("groups counts by material and diameter and lists the plate separately", () => {
    const reference = findWristSizeReference(15);
    if (!reference) throw new Error("Missing 15 cm reference");

    expect(summarizeBracelet([green, reference.platePiece, green, terracotta, { ...green, diameterMm: 10 }]))
      .toEqual({
        stoneCount: 4,
        materials: [
          { name: "Verde bosque", diameterMm: 8, count: 2 },
          { name: "Terracota", diameterMm: 8, count: 1 },
          { name: "Verde bosque", diameterMm: 10, count: 1 },
        ],
        plates: [reference.platePiece],
      });
  });

  it("compares measurements and plate while allowing changes in demo material", () => {
    const small = findWristSizeReference(15);
    const large = findWristSizeReference(20);
    const pieces = buildWristSizeReference(15, terracotta);
    if (!small || !large || !pieces) throw new Error("Missing reference");

    const composition = summarizeBracelet(pieces);
    expect(compareWristReference(composition, small)).toEqual([]);
    expect(compareWristReference(composition, large)).toEqual(["stone-count", "stone-diameter", "plate"]);

    expect(compareWristReference({
      ...composition,
      plates: [{ ...small.platePiece, dimensionsMm: [9, 7.25, 6] }],
    }, small)).toEqual(["plate"]);
  });
  it("reports only the count difference if the matching plate is the only piece", () => {
    const reference = findWristSizeReference(20);
    if (!reference) throw new Error("Missing 20 cm reference");

    expect(compareWristReference(summarizeBracelet([reference.platePiece]), reference))
      .toEqual(["stone-count"]);
  });
});

describe("composition validation", () => {
  it.each<{ pieces: BraceletPiece[]; hasOnePlate: boolean; diameterStatus: string }>([
    { pieces: [logoPlates.chica, green, terracotta], hasOnePlate: true, diameterStatus: "uniform" },
    { pieces: [logoPlates.chica, green, { ...green, diameterMm: 10 }], hasOnePlate: true, diameterStatus: "mixed" },
    { pieces: [logoPlates.chica, { ...green, diameterMm: 9 as Stone["diameterMm"] }], hasOnePlate: true, diameterStatus: "unsupported" },
    { pieces: [logoPlates.grande], hasOnePlate: true, diameterStatus: "no-stones" },
    { pieces: [green], hasOnePlate: false, diameterStatus: "uniform" },
    { pieces: [logoPlates.chica, logoPlates.grande], hasOnePlate: false, diameterStatus: "no-stones" },
  ])("reports plate and diameter checks independently", ({ pieces, hasOnePlate, diameterStatus }) => {
    expect(validateBraceletComposition(summarizeBracelet(pieces))).toEqual({ hasOnePlate, diameterStatus });
  });
});
