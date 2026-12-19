import { logoPlates, type BraceletPiece } from "./replaceLogoPlate";

export const braceletBasePrice = 3500;
export const largePlateSurcharge = 500;

export function getBraceletPrice(pieces: readonly BraceletPiece[]) {
  const surcharge = pieces.some((piece) => piece.kind === "logo-plate" && piece.name === logoPlates.grande.name)
    ? largePlateSurcharge : 0;
  return { surcharge, subtotal: braceletBasePrice + surcharge };
}
