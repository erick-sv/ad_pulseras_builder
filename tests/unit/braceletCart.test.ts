import { expect, test } from "vitest";
import { addBracelet } from "../../src/application/braceletCart";
import { logoPlates, type Stone } from "../../src/domain/replaceLogoPlate";

test("groups identical designs and distinguishes order, finish and plate at the same size", () => {
  const jade: Stone = { kind: "stone", name: "Jade", diameterMm: 10 };
  const jasper: Stone = { kind: "stone", name: "Jaspe rojo", diameterMm: 10 };
  const original = [logoPlates.chica, jade, jasper];
  const designs = [
    original,
    original,
    [logoPlates.chica, jasper, jade],
    [logoPlates.chica, { ...jade, finish: "matte" as const }, jasper],
    [logoPlates.grande, jade, jasper],
  ];
  let cart = addBracelet([], 15, original, () => undefined);
  for (const design of designs.slice(1)) {
    cart = addBracelet(cart, 15, design, () => undefined);
  }
  expect(cart.map(({ quantity }) => quantity)).toEqual([2, 1, 1, 1]);
});
