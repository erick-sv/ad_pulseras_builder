import { logoPlates, plateVariant } from "../domain/replaceLogoPlate";

export function plateLabel(name: string) {
  if (!Object.values(logoPlates).some((plate) => plate.name === name)) return name;
  const { small, metal } = plateVariant(name);
  return `${metal} ${small ? "8mm" : "16mm"}`;
}
