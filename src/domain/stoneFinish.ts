import type { Stone } from "./replaceLogoPlate";

export function supportsMatteFinish(name: Stone["name"]): boolean {
  return name === "Jade";
}

export function hasCompatibleFinish({ name, finish }: Stone): boolean {
  return finish === undefined || (finish === "matte" && supportsMatteFinish(name));
}
