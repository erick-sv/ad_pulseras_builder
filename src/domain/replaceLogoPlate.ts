import { hasExactlyOneLogoPlate } from "./hasExactlyOneLogoPlate";

export interface LogoPlate {
  readonly kind: "logo-plate";
  readonly name: string;
  readonly dimensionsMm: readonly [length: number, width: number, thickness: number];
}

export interface Stone {
  readonly kind: "stone";
  readonly name: string;
  readonly diameterMm: 8 | 10;
}

export type BraceletPiece = LogoPlate | Stone;

type ReplacementResult =
  | { readonly status: "replaced"; readonly pieces: readonly BraceletPiece[] }
  | { readonly status: "invalid-plate-count" | "different-dimensions" };

export function replaceLogoPlate(
  pieces: readonly BraceletPiece[],
  replacement: LogoPlate,
): ReplacementResult {
  if (!hasExactlyOneLogoPlate(pieces)) {
    return { status: "invalid-plate-count" };
  }

  const current = pieces.find((piece) => piece.kind === "logo-plate");
  if (current === undefined) {
    return { status: "invalid-plate-count" };
  }

  // Equal demo dimensions preserve the footprint. This is not a sizing check.
  if (current.dimensionsMm.some((value, index) => value !== replacement.dimensionsMm[index])) {
    return { status: "different-dimensions" };
  }

  return {
    status: "replaced",
    pieces: pieces.map((piece) => piece === current ? replacement : piece),
  };
}
