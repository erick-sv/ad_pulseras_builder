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

// The plate and, for an odd stone count, the opposite stone lie on the axis.
export function mirrorStonePattern(
  pieces: readonly BraceletPiece[],
  selectedStoneIndex: number | null,
): PatternResult {
  if (!hasExactlyOneLogoPlate(pieces)) return { status: "invalid-plate-count" };

  const plateIndex = pieces.findIndex((piece) => piece.kind === "logo-plate");
  const stoneCount = pieces.length - 1;
  if (stoneCount === 0) return { status: "no-stones" };

  const indexAt = (offset: number) => (plateIndex + offset + pieces.length) % pieces.length;
  const pairs = Math.floor(stoneCount / 2);
  const selectedOffset = selectedStoneIndex === null ? 0
    : (selectedStoneIndex - plateIndex + pieces.length) % pieces.length;
  const direction = selectedOffset > stoneCount - pairs ? -1 : 1;
  const next = [...pieces];

  for (let offset = 1; offset <= pairs; offset++) {
    const source = pieces[indexAt(direction * offset)];
    const targetIndex = indexAt(-direction * offset);
    const target = pieces[targetIndex];
    if (source.kind !== "stone" || target.kind !== "stone" || source.diameterMm !== target.diameterMm) {
      return { status: "different-diameter" };
    }
    if (!hasCompatibleFinish(source)) return { status: "incompatible-finish" };
    next[targetIndex] = source;
  }

  return { status: "applied", pieces: next };
}
