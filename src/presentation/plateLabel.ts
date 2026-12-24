import { logoPlates } from "../domain/replaceLogoPlate";

// Keep persisted plate keys stable when displaying the silver fineness.
export function plateLabel(name: string) {
  return name === logoPlates.chica.name || name === logoPlates.grande.name ? name + " .925" : name;
}
