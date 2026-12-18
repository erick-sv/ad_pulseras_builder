import type { BraceletPiece, Stone } from "./replaceLogoPlate";
import { hasCompatibleFinish } from "./stoneFinish";

type StoneReplacementResult =
  | { readonly status: "replaced"; readonly pieces: readonly BraceletPiece[] }
  | { readonly status: "invalid-stone" | "different-diameter" | "incompatible-finish" };

export function replaceStone(
  pieces: readonly BraceletPiece[],
  index: number,
  replacement: Stone,
): StoneReplacementResult {
  const current = pieces[index];
  if (current?.kind !== "stone") {
    return { status: "invalid-stone" };
  }

  if (current.diameterMm !== replacement.diameterMm) {
    return { status: "different-diameter" };
  }
  if (!hasCompatibleFinish(replacement)) return { status: "incompatible-finish" };

  // For this demo edit, preserve the diameter and every other piece.
  return {
    status: "replaced",
    pieces: pieces.map((piece, position) => position === index ? replacement : piece),
  };
}
