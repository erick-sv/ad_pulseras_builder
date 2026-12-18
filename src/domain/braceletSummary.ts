import { hasExactlyOneLogoPlate } from "./hasExactlyOneLogoPlate";
import type { BraceletPiece, LogoPlate, Stone } from "./replaceLogoPlate";

interface MaterialCount {
  readonly name: string;
  readonly diameterMm: Stone["diameterMm"];
  readonly finish?: Stone["finish"];
  readonly count: number;
}

export interface BraceletComposition {
  readonly stoneCount: number;
  readonly materials: readonly MaterialCount[];
  readonly plates: readonly LogoPlate[];
}

export function summarizeBracelet(pieces: readonly BraceletPiece[]): BraceletComposition {
  const materials = new Map<string, MaterialCount>();
  const plates: LogoPlate[] = [];
  let stoneCount = 0;

  for (const piece of pieces) {
    if (piece.kind === "logo-plate") {
      plates.push(piece);
      continue;
    }

    const { name, diameterMm, finish } = piece;
    const key = JSON.stringify([name, diameterMm, finish]);
    materials.set(key, {
      name, diameterMm, count: (materials.get(key)?.count ?? 0) + 1,
      ...(finish && { finish }),
    });
    stoneCount++;
  }

  return { stoneCount, materials: [...materials.values()], plates };
}

export function validateBraceletComposition(composition: BraceletComposition) {
  const diameters = new Set(composition.materials.map(({ diameterMm }) => diameterMm));
  const unsupportedDiameter = [...diameters].some((diameter) => diameter !== 8 && diameter !== 10);

  return {
    hasOnePlate: hasExactlyOneLogoPlate(composition.plates),
    diameterStatus: diameters.size === 0 ? "no-stones" :
      unsupportedDiameter ? "unsupported" :
      diameters.size > 1 ? "mixed" : "uniform",
  } as const;
}
