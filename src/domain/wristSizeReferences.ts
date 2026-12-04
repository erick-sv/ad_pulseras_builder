import type { WristSizeCm } from "./wristSize";

interface WristSizeReference {
  readonly wristCm: WristSizeCm;
  readonly stoneCount: number;
  readonly stoneDiameterMm: 8 | 10;
  readonly plate: "chica" | "grande";
}

// Observed builds documented in DOMAIN_RULES.md. These are reference samples.
const samples: readonly WristSizeReference[] = [
  { wristCm: 15, stoneCount: 21, stoneDiameterMm: 8, plate: "chica" },
  { wristCm: 20, stoneCount: 19, stoneDiameterMm: 10, plate: "grande" },
];

export function findWristSizeReference(size: WristSizeCm | null): WristSizeReference | undefined {
  return samples.find((sample) => sample.wristCm === size);
}
