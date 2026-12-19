import { expect, it } from "vitest";
import { logoPlates } from "../../src/domain/replaceLogoPlate";
import { buildEstimatedBracelet, findWristSizeEstimate } from "../../src/domain/wristSizeEstimates";
import { wristSizesCm } from "../../src/domain/wristSize";

it("uses the approved quantities and identifies the one tested small-plate sample", () => {
  expect(wristSizesCm.map((size) => findWristSizeEstimate(size, 8)?.stoneCount))
    .toEqual([19, 20, 21, 22, 24, 25, 26, 27, 29, 30]);
  expect(wristSizesCm.map((size) => findWristSizeEstimate(size, 10)?.stoneCount))
    .toEqual([13, 14, 15, 16, 17, 18, 19, 20, 21, 22]);
  expect(wristSizesCm.flatMap((size) =>
    [8, 10].filter((diameter) => findWristSizeEstimate(size, diameter)?.hasPhysicalSample)
      .map((diameter) => [size, diameter]),
  )).toEqual([[15, 8]]);
  expect(findWristSizeEstimate(12, 8)).toBeUndefined();
  expect(findWristSizeEstimate(15, 9)).toBeUndefined();
  const jade = { kind: "stone", name: "Jade", diameterMm: 10 } as const;
  expect(buildEstimatedBracelet(20, jade)).toEqual([logoPlates.chica, ...Array(20).fill(jade)]);
});
