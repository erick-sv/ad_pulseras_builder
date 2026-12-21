import { hasExactlyOneLogoPlate } from "./hasExactlyOneLogoPlate";
import type { BraceletPiece, Stone } from "./replaceLogoPlate";
import { hasCompatibleFinish } from "./stoneFinish";

export type StonePattern = readonly [Stone] | readonly [Stone, Stone];

type PatternResult =
  | { readonly status: "applied"; readonly pieces: readonly BraceletPiece[] }
  | { readonly status: "invalid-plate-count" | "no-stones" | "different-diameter" | "incompatible-finish" };

export function applyStonePattern(
  pieces: readonly BraceletPiece[],
  pattern: StonePattern,
): PatternResult {
  if (!hasExactlyOneLogoPlate(pieces)) return { status: "invalid-plate-count" };
  if (!pattern.every(hasCompatibleFinish)) return { status: "incompatible-finish" };

  const replacements = pattern[1] === undefined
    ? [pattern[0], pattern[0]] as const
    : [pattern[0], pattern[1]] as const;
  const next = [...pieces];
  let alternate = false;
  let stoneCount = 0;

  for (const [index, piece] of pieces.entries()) {
    if (piece.kind !== "stone") continue;

    const material = replacements[alternate ? 1 : 0];
    if (material.diameterMm !== piece.diameterMm) return { status: "different-diameter" };

    next[index] = material;
    alternate = !alternate;
    stoneCount++;
  }

  if (stoneCount === 0) return { status: "no-stones" };
  return { status: "applied", pieces: next };
}

export function applyStoneSequence(pieces: readonly BraceletPiece[], sequence: readonly Stone[]) {
  if (!hasExactlyOneLogoPlate(pieces) || sequence.length !== pieces.length - 1 ||
      !sequence.every(hasCompatibleFinish)) return undefined;

  let index = 0;
  const next = [...pieces];
  for (const [position, piece] of pieces.entries()) {
    if (piece.kind !== "stone") continue;
    const stone = sequence[index++];
    if (stone.diameterMm !== piece.diameterMm) return undefined;
    next[position] = stone;
  }
  return next;
}
