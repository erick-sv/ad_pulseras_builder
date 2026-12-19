import { summarizeBracelet, type BraceletComposition } from "./braceletSummary";
import { logoPlates, type BraceletPiece, type LogoPlate, type Stone } from "./replaceLogoPlate";
import type { WristSizeCm } from "./wristSize";
import { hasCompatibleFinish } from "./stoneFinish";

interface WristSizeReference {
  readonly wristCm: WristSizeCm;
  readonly stoneCount: number;
  readonly stoneDiameterMm: 8 | 10;
  readonly plate: "chica" | "grande";
  readonly platePiece: LogoPlate;
  readonly observedComfort?: "comfortable";
}

// Observed builds documented in DOMAIN_RULES.md. These are reference samples.
const samples: readonly WristSizeReference[] = [
  {
    wristCm: 15,
    stoneCount: 21,
    stoneDiameterMm: 8,
    plate: "chica",
    platePiece: logoPlates.chica,
    observedComfort: "comfortable",
  },
  {
    wristCm: 20,
    stoneCount: 19,
    stoneDiameterMm: 10,
    plate: "grande",
    platePiece: logoPlates.grande,
    observedComfort: "comfortable",
  },
];

export function findWristSizeReference(
  size: WristSizeCm | null,
  diameter?: Stone["diameterMm"],
): WristSizeReference | undefined {
  return samples.find((sample) => sample.wristCm === size &&
    (diameter === undefined || sample.stoneDiameterMm === diameter));
}

export function buildWristSizeReference(
  size: WristSizeCm | null,
  stone: Stone,
): readonly BraceletPiece[] | undefined {
  const sample = findWristSizeReference(size, stone.diameterMm);
  if (!sample || !hasCompatibleFinish(stone)) return undefined;

  return [sample.platePiece, ...Array.from({ length: sample.stoneCount }, () => stone)];
}

type ReferenceDifference = "stone-count" | "stone-diameter" | "plate";

export function compareWristReference(
  composition: BraceletComposition,
  sample: WristSizeReference,
): readonly ReferenceDifference[] {
  const differences: ReferenceDifference[] = [];

  if (composition.stoneCount !== sample.stoneCount) differences.push("stone-count");
  if (composition.materials.some(({ diameterMm }) => diameterMm !== sample.stoneDiameterMm)) {
    differences.push("stone-diameter");
  }

  const [plate] = composition.plates;
  if (composition.plates.length !== 1 || plate?.name !== sample.platePiece.name ||
      plate.dimensionsMm.some((value, index) => value !== sample.platePiece.dimensionsMm[index])) {
    differences.push("plate");
  }

  return differences;
}

export function matchesComfortableWristReference(
  pieces: readonly BraceletPiece[],
  size: WristSizeCm,
  diameter: Stone["diameterMm"],
): boolean {
  const reference = findWristSizeReference(size, diameter);
  return reference?.observedComfort === "comfortable" &&
    compareWristReference(summarizeBracelet(pieces), reference).length === 0;
}
