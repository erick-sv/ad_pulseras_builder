import type { Stone } from "../domain/replaceLogoPlate";
import { hasCompatibleFinish } from "../domain/stoneFinish";

export interface StoneMaterial {
  readonly stone: Stone;
  readonly color: string;
  readonly textureUrl: string;
  readonly roughness: number;
}

function parseMaterial(value: unknown): StoneMaterial {
  if (!value || typeof value !== "object" || !("name" in value) ||
      typeof value.name !== "string" || !value.name.trim() ||
      !("diameterMm" in value) || (value.diameterMm !== 8 && value.diameterMm !== 10) ||
      !("color" in value) || typeof value.color !== "string" || !/^#[0-9a-f]{6}$/i.test(value.color) ||
      !("textureUrl" in value) || typeof value.textureUrl !== "string" ||
      !/^assets\/materials\/[a-z0-9-]+\.webp$/.test(value.textureUrl) ||
      !("roughness" in value) || typeof value.roughness !== "number" ||
      !(value.roughness >= 0 && value.roughness <= 1)) {
    throw new Error("Entrada de catálogo inválida");
  }

  const finish = "finish" in value ? value.finish : undefined;
  if (finish !== undefined && finish !== "matte") throw new Error("Acabado inválido");
  const stone: Stone = { kind: "stone", name: value.name.trim(), diameterMm: value.diameterMm, finish };
  if (!hasCompatibleFinish(stone)) throw new Error("Acabado incompatible");
  return { stone, color: value.color, textureUrl: value.textureUrl, roughness: value.roughness };
}

export async function loadStoneCatalog(signal: AbortSignal): Promise<readonly StoneMaterial[]> {
  const response = await fetch(import.meta.env.BASE_URL + "catalog/materials.json", { cache: "no-cache", signal });
  if (!response.ok) throw new Error("Catálogo no disponible");
  const entries: unknown = await response.json();
  if (!Array.isArray(entries) || !entries.length) throw new Error("Catálogo vacío o inválido");
  const materials = entries.map(parseMaterial);
  if (new Set(materials.map(({ stone }) => JSON.stringify([stone.diameterMm, stone.name]))).size !== materials.length) {
    throw new Error("Material duplicado en el catálogo");
  }
  return materials;
}
