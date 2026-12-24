import { logoPlates, plateVariant, type BraceletPiece } from "./replaceLogoPlate";

export const braceletBasePrice = 3500;
export const largePlateSurcharge = 500;
export const goldBraceletPrice = 19000;
export const smallGoldBraceletPrice = 14000;

export function getBraceletPrice(pieces: readonly BraceletPiece[]) {
  const plate = pieces.find((piece) => piece.kind === "logo-plate");
  if (!plate || !Object.values(logoPlates).some(({ name }) => name === plate.name)) {
    return { surcharge: 0, subtotal: braceletBasePrice };
  }
  const { small, metal } = plateVariant(plate.name);
  const subtotal = metal === "Plata .925"
    ? braceletBasePrice + (small ? 0 : largePlateSurcharge)
    : small ? smallGoldBraceletPrice : goldBraceletPrice;
  return { surcharge: subtotal - braceletBasePrice, subtotal };
}
