import { hasExactlyOneLogoPlate } from "./hasExactlyOneLogoPlate";
import type { BraceletPiece, Stone } from "./replaceLogoPlate";
import { hasCompatibleFinish } from "./stoneFinish";

export type StoneInsertionPosition = "before" | "after" | "end";

type StoneCountResult =
  | { readonly status: "added"; readonly pieces: readonly BraceletPiece[]; readonly index: number }
  | { readonly status: "removed"; readonly pieces: readonly BraceletPiece[] }
  | { readonly status: "invalid-plate-count" | "different-diameter" | "invalid-stone" | "incompatible-finish" };

export function insertStone(
  pieces: readonly BraceletPiece[],
  stone: Stone,
  diameterMm: Stone["diameterMm"],
  position: StoneInsertionPosition,
  selectedIndex: number | null,
): StoneCountResult {
  if (!hasExactlyOneLogoPlate(pieces)) return { status: "invalid-plate-count" };
  if (!hasCompatibleFinish(stone)) return { status: "incompatible-finish" };
  if (stone.diameterMm !== diameterMm ||
      pieces.some((piece) => piece.kind === "stone" && piece.diameterMm !== diameterMm)) {
    return { status: "different-diameter" };
  }

  let index = pieces.length;
  if (position !== "end") {
    if (selectedIndex === null || pieces[selectedIndex]?.kind !== "stone") {
      return { status: "invalid-stone" };
    }
    index = position === "before" ? selectedIndex : selectedIndex + 1;
  }

  return {
    status: "added",
    pieces: [...pieces.slice(0, index), stone, ...pieces.slice(index)],
    index,
  };
}

export function removeStoneAt(pieces: readonly BraceletPiece[], index: number | null): StoneCountResult {
  if (!hasExactlyOneLogoPlate(pieces)) return { status: "invalid-plate-count" };
  if (index === null || pieces[index]?.kind !== "stone") return { status: "invalid-stone" };

  return { status: "removed", pieces: pieces.filter((_, position) => position !== index) };
}
