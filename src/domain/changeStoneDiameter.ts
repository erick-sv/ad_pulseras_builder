import type { BraceletPiece, Stone } from "./replaceLogoPlate";

type DiameterChange =
  | { readonly status: "changed"; readonly diameterMm: Stone["diameterMm"]; readonly pieces: readonly BraceletPiece[] }
  | { readonly status: "unchanged" | "invalid-diameter" };

export function changeStoneDiameter(
  pieces: readonly BraceletPiece[],
  currentDiameterMm: Stone["diameterMm"],
  diameterMm: number,
): DiameterChange {
  if (diameterMm !== 8 && diameterMm !== 10) return { status: "invalid-diameter" };
  if (diameterMm === currentDiameterMm) return { status: "unchanged" };

  return {
    status: "changed",
    diameterMm,
    pieces: pieces.some((piece) => piece.kind === "stone")
      ? pieces.map((piece) => piece.kind === "stone" ? { ...piece, diameterMm } : piece)
      : pieces,
  };
}
