import { hasExactlyOneLogoPlate } from "./hasExactlyOneLogoPlate";
import type { BraceletPiece, Stone } from "./replaceLogoPlate";

type StoneCountResult =
  | { readonly status: "added" | "removed"; readonly pieces: readonly BraceletPiece[] }
  | { readonly status: "invalid-plate-count" | "different-diameter" | "invalid-stone" };

export function appendStone(
  pieces: readonly BraceletPiece[],
  stone: Stone,
  diameterMm: Stone["diameterMm"],
): StoneCountResult {
  if (!hasExactlyOneLogoPlate(pieces)) return { status: "invalid-plate-count" };
  if (stone.diameterMm !== diameterMm ||
      pieces.some((piece) => piece.kind === "stone" && piece.diameterMm !== diameterMm)) {
    return { status: "different-diameter" };
  }

  return { status: "added", pieces: [...pieces, stone] };
}

export function removeStoneAt(pieces: readonly BraceletPiece[], index: number | null): StoneCountResult {
  if (!hasExactlyOneLogoPlate(pieces)) return { status: "invalid-plate-count" };
  if (index === null || pieces[index]?.kind !== "stone") return { status: "invalid-stone" };

  return { status: "removed", pieces: pieces.filter((_, position) => position !== index) };
}
