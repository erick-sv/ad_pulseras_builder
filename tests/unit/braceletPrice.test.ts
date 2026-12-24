import { expect, test } from "vitest";
import { getBraceletPrice } from "../../src/domain/braceletPrice";
import { logoPlates, replaceLogoPlate, type BraceletPiece } from "../../src/domain/replaceLogoPlate";

test("switching between equal-size plates replaces the price instead of stacking charges", () => {
  let pieces: readonly BraceletPiece[] = [logoPlates.chica];
  for (const [plate, total] of [[logoPlates.grande, 4000], [logoPlates.oroChica, 14000], [logoPlates.oro, 19000],
    [logoPlates.blanco, 19000], [logoPlates.blancoChica, 14000],
    [logoPlates.grande, 4000], [logoPlates.chica, 3500]] as const) {
    const result = replaceLogoPlate(pieces, plate);
    if (result.status !== "replaced") throw new Error(result.status);
    pieces = result.pieces;
    expect(getBraceletPrice(pieces)).toEqual({ surcharge: total - 3500, subtotal: total });
  }
});
