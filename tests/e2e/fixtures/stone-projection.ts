import type { Locator } from "@playwright/test";
import { MathUtils, PerspectiveCamera, Vector3 } from "three";

export async function stoneProjection(canvas: Locator, index: number, azimuth: number, polar = 65) {
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("The demo canvas is not visible");

  const camera = new PerspectiveCamera(48, bounds.width / bounds.height);
  const distance = Number(await canvas.getAttribute("data-camera-distance"));
  if (!distance) throw new Error("The camera distance is not available");
  camera.position.setFromSphericalCoords(distance, MathUtils.degToRad(polar), MathUtils.degToRad(azimuth));
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();

  // The demo arranges three pieces clockwise from the top of the ring.
  const angle = Math.PI / 2 - (2 * Math.PI * index) / 3;
  const center = new Vector3(2.1 * Math.cos(angle), 2.1 * Math.sin(angle), 0);
  const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const point = center.clone().project(camera);
  const edge = center.addScaledVector(right, 0.46).project(camera);

  return {
    x: (point.x + 1) * bounds.width / 2,
    y: (1 - point.y) * bounds.height / 2,
    radius: Math.ceil(Math.abs(edge.x - point.x) * bounds.width / 2),
  };
}
