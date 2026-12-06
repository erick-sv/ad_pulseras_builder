import { describe, expect, it } from "vitest";
import { summarizeBracelet } from "../../src/domain/braceletSummary";
import type { Stone } from "../../src/domain/replaceLogoPlate";
import { buildWristSizeReference, compareWristReference, findWristSizeReference } from "../../src/domain/wristSizeReferences";

const green: Stone = { kind: "stone", name: "Verde bosque", diameterMm: 8 };
const terracotta: Stone = { ...green, name: "Terracota" };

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
