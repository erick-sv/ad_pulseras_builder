import { Group, Object3D } from "three";
import { expect, it } from "vitest";
import { logoPlates, plateVariant } from "../../src/domain/replaceLogoPlate";
import { frontMark, plateDisplay, rearMark, viewerPlate, withCartPlate } from "../../src/engine/plateDisplay";

it.each(Object.values(logoPlates))("limits visual changes to long plates in the builder: $name", (plate) => {
  const { small } = plateVariant(plate.name);
  const display = plateDisplay(plate, small, false);
  expect(display.adjusted).toBe(!small);
  expect(display.rotation).toBe(Math.PI);
  expect(display.widthRatio * plate.dimensionsMm[1]).toBeCloseTo(small ? 7.25 : 8);
  expect(display.thicknessRatio * plate.dimensionsMm[2]).toBeCloseTo(small ? 5.25 : 6.5);
  expect(plateDisplay(plate, small, true)).toEqual({
    adjusted: false, widthRatio: 1, thicknessRatio: 1, rotation: small ? Math.PI : 0,
  });
  expect(plate.dimensionsMm).toEqual(small ? [9, 7.25, 5.25] : [17, 9, 8]);
});

it("preserves the original cart projection and restores the viewer after capture failure", () => {
  const plate = new Group();
  const front = new Object3D();
  const rear = new Object3D();
  plate.name = viewerPlate;
  front.name = frontMark;
  rear.name = rearMark;
  plate.add(front, rear);
  plate.scale.set(1, 8, 6.5);
  plate.userData.physicalThicknessScale = 8;
  front.scale.x = 8 / 9;
  front.rotation.z = Math.PI;
  expect(() => withCartPlate(plate, () => {
    expect(plate.scale.y).toBeCloseTo(9);
    expect(plate.scale.z).toBe(8);
    expect(front.scale.x).toBe(1);
    expect(front.rotation.z).toBe(0);
    expect(rear.visible).toBe(false);
    throw new Error("capture interrupted");
  })).toThrow("capture interrupted");
  expect(plate.scale.y).toBe(8);
  expect(plate.scale.z).toBe(6.5);
  expect(front.scale.x).toBe(8 / 9);
  expect(front.rotation.z).toBe(Math.PI);
  expect(rear.visible).toBe(true);
});
