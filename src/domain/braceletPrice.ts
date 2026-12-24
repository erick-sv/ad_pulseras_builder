import { logoPlates, type BraceletPiece } from "./replaceLogoPlate";

export const braceletBasePrice = 3500;
export const largePlateSurcharge = 500;
export const goldBraceletPrice = 19000;
export const smallGoldBraceletPrice = 14000;

export function getBraceletPrice(pieces: readonly BraceletPiece[]) {
  const plate = pieces.find((piece) => piece.kind === "logo-plate");
  let subtotal = braceletBasePrice;
  if (plate?.name === logoPlates.grande.name) subtotal += largePlateSurcharge;
  if (plate?.name === logoPlates.oroChica.name) subtotal = smallGoldBraceletPrice;
  if (plate?.name === logoPlates.oro.name) subtotal = goldBraceletPrice;
  return { surcharge: subtotal - braceletBasePrice, subtotal };
}
