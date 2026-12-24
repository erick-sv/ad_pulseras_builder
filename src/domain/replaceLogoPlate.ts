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
  readonly finish?: "matte";
}

export type BraceletPiece = LogoPlate | Stone;

export const logoPlates = {
  chica: { kind: "logo-plate", name: "Placa chica", dimensionsMm: [9, 7.25, 5.25] },
  grande: { kind: "logo-plate", name: "Placa grande", dimensionsMm: [17, 7, 6] },
  oroChica: { kind: "logo-plate", name: "Oro 14 chica", dimensionsMm: [9, 7.25, 5.25] },
  oro: { kind: "logo-plate", name: "Oro 14", dimensionsMm: [17, 7, 6] },
  blancoChica: { kind: "logo-plate", name: "Oro 14k Blanco 8mm", dimensionsMm: [9, 7.25, 5.25] },
  blanco: { kind: "logo-plate", name: "Oro 14k Blanco 16mm", dimensionsMm: [17, 7, 6] },
} as const satisfies Record<string, LogoPlate>;

// Existing names are persistence keys for previously saved carts.
export function plateVariant(name: string) {
  const small = name === logoPlates.chica.name || name === logoPlates.oroChica.name || name === logoPlates.blancoChica.name;
  const metal = name === logoPlates.blanco.name || name === logoPlates.blancoChica.name ? "Oro 14k Blanco"
    : name === logoPlates.oro.name || name === logoPlates.oroChica.name ? "Oro 14k Amarillo"
    : "Plata .925";
  return { small, metal };
}

type ReplacementResult =
  | { readonly status: "replaced"; readonly pieces: readonly BraceletPiece[] }
  | { readonly status: "unchanged" | "invalid-plate-count" | "unknown-plate" };

function isSamePlate(first: LogoPlate, second: LogoPlate) {
  return first.name === second.name &&
    first.dimensionsMm.every((value, index) => value === second.dimensionsMm[index]);
}

export function replaceLogoPlate(
  pieces: readonly BraceletPiece[],
  replacement: LogoPlate,
): ReplacementResult {
  if (!hasExactlyOneLogoPlate(pieces)) return { status: "invalid-plate-count" };

  const variant = Object.values(logoPlates).find((plate) => isSamePlate(plate, replacement));
  if (!variant) return { status: "unknown-plate" };

  const current = pieces.find((piece) => piece.kind === "logo-plate");
  if (!current) return { status: "invalid-plate-count" };
  if (isSamePlate(current, variant)) return { status: "unchanged" };

  return {
    status: "replaced",
    pieces: pieces.map((piece) => piece === current ? variant : piece),
  };
}
