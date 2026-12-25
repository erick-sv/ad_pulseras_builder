import type { Stone } from "../domain/replaceLogoPlate";
import { hasCompatibleFinish } from "../domain/stoneFinish";

export interface StoneMaterial {
  readonly stone: Stone;
  readonly color: string;
  readonly textureUrl: string;
  readonly roughness: number;
  readonly metalness?: number;
  readonly clearcoat?: number;
  readonly bumpUrl?: string;
}

function optionalNormalizedNumber(value: unknown): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "number" || !(value >= 0 && value <= 1)) {
    throw new Error("Propiedad de superficie inválida");
  }
  return value;
}

const texturePath = /^assets\/materials\/[a-z0-9-]+\.webp$/;

function parseMaterial(value: unknown): StoneMaterial {
  if (!value || typeof value !== "object" || !("name" in value) ||
      typeof value.name !== "string" || !value.name.trim() ||
      !("diameterMm" in value) || (value.diameterMm !== 8 && value.diameterMm !== 10) ||
      !("color" in value) || typeof value.color !== "string" || !/^#[0-9a-f]{6}$/i.test(value.color) ||
      !("textureUrl" in value) || typeof value.textureUrl !== "string" ||
      !texturePath.test(value.textureUrl) ||
      !("roughness" in value) || typeof value.roughness !== "number" ||
      !(value.roughness >= 0 && value.roughness <= 1)) {
    throw new Error("Entrada de catálogo inválida");
  }

  const finish = "finish" in value ? value.finish : undefined;
  if (finish !== undefined && finish !== "matte") throw new Error("Acabado inválido");
  const stone: Stone = { kind: "stone", name: value.name.trim(), diameterMm: value.diameterMm, finish };
  if (!hasCompatibleFinish(stone)) throw new Error("Acabado incompatible");
  const bumpUrl = "bumpUrl" in value ? value.bumpUrl : undefined;
  if (bumpUrl !== undefined && (typeof bumpUrl !== "string" || !texturePath.test(bumpUrl))) {
    throw new Error("Mapa de relieve inválido");
  }
  return {
    stone, color: value.color, textureUrl: value.textureUrl, roughness: value.roughness, bumpUrl,
    metalness: optionalNormalizedNumber("metalness" in value ? value.metalness : undefined),
    clearcoat: optionalNormalizedNumber("clearcoat" in value ? value.clearcoat : undefined),
  };
}

declare const __AD_CATALOG__: unknown;

async function fetchDevelopmentCatalog(signal: AbortSignal): Promise<unknown> {
  const response = await fetch(import.meta.env.BASE_URL + "catalog/materials.json", { cache: "no-cache", signal });
  if (!response.ok) throw new Error("Catálogo no disponible");
  return response.json();
}

export async function loadStoneCatalog(signal: AbortSignal): Promise<readonly StoneMaterial[]> {
  // Keep the deployed viewer independent of a second network round trip.
  const entries = import.meta.env.PROD ? __AD_CATALOG__ : await fetchDevelopmentCatalog(signal);
  if (!Array.isArray(entries) || !entries.length) throw new Error("Catálogo vacío o inválido");
  const materials = entries.map(parseMaterial);
  if (new Set(materials.map(({ stone }) => JSON.stringify([stone.diameterMm, stone.name]))).size !== materials.length) {
    throw new Error("Material duplicado en el catálogo");
  }
  return materials;
}
