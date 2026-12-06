import type { BraceletPiece, LogoPlate, Stone } from "./replaceLogoPlate";

interface MaterialCount {
  readonly name: string;
  readonly diameterMm: Stone["diameterMm"];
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

    const { name, diameterMm } = piece;
    const key = `${diameterMm}:${name}`;
    materials.set(key, { name, diameterMm, count: (materials.get(key)?.count ?? 0) + 1 });
    stoneCount++;
  }

  return { stoneCount, materials: [...materials.values()], plates };
}
