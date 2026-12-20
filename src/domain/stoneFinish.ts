import type { Stone } from "./replaceLogoPlate";

export const matteBlackAgateName = "Ágata negra";

export function hasCompatibleFinish({ name, diameterMm, finish }: Stone): boolean {
  if (name === matteBlackAgateName) return diameterMm === 10 && finish === "matte";
  return finish === undefined;
}
