import type { BraceletPiece } from "./replaceLogoPlate";

type StoneSwapResult =
  | { readonly status: "swapped"; readonly pieces: readonly BraceletPiece[] }
  | { readonly status: "unchanged" | "invalid-stone" | "different-diameter" };

export function swapStones(
  pieces: readonly BraceletPiece[],
  from: number,
  to: number,
): StoneSwapResult {
  const source = pieces[from];
  const target = pieces[to];

  if (source?.kind !== "stone" || target?.kind !== "stone") {
    return { status: "invalid-stone" };
  }
  if (from === to) return { status: "unchanged" };
  if (source.diameterMm !== target.diameterMm) return { status: "different-diameter" };

  const next = [...pieces];
  next[from] = target;
  next[to] = source;
  return { status: "swapped", pieces: next };
}
