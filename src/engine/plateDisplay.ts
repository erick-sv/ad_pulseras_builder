import type { Object3D } from "three";
import type { LogoPlate } from "../domain/replaceLogoPlate";

export const viewerPlate = "large-plate-viewer";
export const frontMark = "large-plate-front";
export const rearMark = "large-plate-rear";

export function plateDisplay(plate: LogoPlate, small: boolean, studio: boolean) {
  const width = plate.dimensionsMm[1];
  const adjusted = !small && !studio;
  return {
    adjusted,
    widthRatio: adjusted ? 8 / width : 1,
    thicknessRatio: adjusted ? 6.5 / plate.dimensionsMm[2] : 1,
    rotation: small || adjusted ? Math.PI : 0,
  };
}

// The cart uses the live scene synchronously. Restore its original projection
// for the capture, then put the interactive transforms back even on failure.
export function withCartPlate<T>(scene: Object3D, capture: () => T): T {
  const plate = scene.getObjectByName(viewerPlate);
  const front = plate?.getObjectByName(frontMark);
  const rear = plate?.getObjectByName(rearMark);
  if (!plate || !front || !rear) return capture();

  const width = plate.scale.y;
  const thickness = plate.scale.z;
  const ratio = front.scale.x;
  const rotation = front.rotation.z;
  const visible = rear.visible;
  try {
    plate.scale.y = width / ratio;
    plate.scale.z = plate.userData.physicalThicknessScale ?? thickness;
    front.scale.x = 1;
    front.rotation.z = 0;
    rear.visible = false;
    return capture();
  } finally {
    plate.scale.y = width;
    plate.scale.z = thickness;
    front.scale.x = ratio;
    front.rotation.z = rotation;
    rear.visible = visible;
  }
}
