import type { Stone } from "./replaceLogoPlate";

export function hasCompatibleFinish({ finish }: Stone): boolean {
  return finish === undefined;
}
