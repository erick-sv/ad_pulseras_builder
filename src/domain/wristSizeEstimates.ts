import { logoPlates, type BraceletPiece, type Stone } from "./replaceLogoPlate";
import { hasCompatibleFinish } from "./stoneFinish";
import { isWristSizeCm, type WristSizeCm } from "./wristSize";

// Approved starting quantities for designs with the small plate, independent of the physical samples.
const stoneCounts = {
  13: { 8: 19, 10: 13 },
  14: { 8: 20, 10: 14 },
  15: { 8: 21, 10: 15 },
  16: { 8: 22, 10: 16 },
  17: { 8: 24, 10: 17 },
  18: { 8: 25, 10: 18 },
  19: { 8: 26, 10: 19 },
  20: { 8: 27, 10: 20 },
  21: { 8: 29, 10: 21 },
  22: { 8: 30, 10: 22 },
} satisfies Record<WristSizeCm, Record<Stone["diameterMm"], number>>;

export function findWristSizeEstimate(size: number, diameter: number) {
  if (!isWristSizeCm(size) || (diameter !== 8 && diameter !== 10)) return undefined;
  return {
    stoneCount: stoneCounts[size][diameter],
    hasPhysicalSample: size === 15 && diameter === 8,
  };
}

export function buildEstimatedBracelet(size: WristSizeCm, stone: Stone): readonly BraceletPiece[] | undefined {
  const estimate = findWristSizeEstimate(size, stone.diameterMm);
  if (!estimate || !hasCompatibleFinish(stone)) return undefined;
  return [logoPlates.chica, ...Array.from({ length: estimate.stoneCount }, () => stone)];
}
