import type { BraceletPiece, LogoPlate, Stone } from "./replaceLogoPlate";
import type { WristSizeCm } from "./wristSize";

interface WristSizeReference {
  readonly wristCm: WristSizeCm;
  readonly stoneCount: number;
  readonly stoneDiameterMm: 8 | 10;
  readonly plate: "chica" | "grande";
  readonly platePiece: LogoPlate;
}

// Observed builds documented in DOMAIN_RULES.md. These are reference samples.
const samples: readonly WristSizeReference[] = [
  {
    wristCm: 15,
    stoneCount: 21,
    stoneDiameterMm: 8,
    plate: "chica",
    platePiece: { kind: "logo-plate", name: "Placa chica", dimensionsMm: [9, 7.25, 5.25] },
  },
  {
    wristCm: 20,
    stoneCount: 19,
    stoneDiameterMm: 10,
    plate: "grande",
    platePiece: { kind: "logo-plate", name: "Placa grande", dimensionsMm: [17, 7, 6] },
  },
];

export function findWristSizeReference(size: WristSizeCm | null): WristSizeReference | undefined {
  return samples.find((sample) => sample.wristCm === size);
}

export function buildWristSizeReference(
  size: WristSizeCm | null,
  stone: Stone,
): readonly BraceletPiece[] | undefined {
  const sample = findWristSizeReference(size);
  if (!sample || stone.diameterMm !== sample.stoneDiameterMm) return undefined;

  return [sample.platePiece, ...Array.from({ length: sample.stoneCount }, () => stone)];
}
