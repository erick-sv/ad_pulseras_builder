import { createStore } from "zustand/vanilla";
import { replaceLogoPlate, type BraceletPiece, type LogoPlate, type Stone } from "../domain/replaceLogoPlate";
import { replaceStone } from "../domain/replaceStone";

interface BraceletState {
  readonly pieces: readonly BraceletPiece[];
  readonly replacementStatus: ReturnType<typeof replaceLogoPlate>["status"] | null;
  readonly stoneReplacementStatus: ReturnType<typeof replaceStone>["status"] | null;
  replacePlate: (plate: LogoPlate) => void;
  replaceStone: (index: number, stone: Stone) => void;
}

export function createBraceletStore(initialPieces: readonly BraceletPiece[]) {
  return createStore<BraceletState>()((set) => ({
    pieces: initialPieces,
    replacementStatus: null,
    stoneReplacementStatus: null,
    replaceStone: (index, stone) => set(({ pieces }) => {
      const result = replaceStone(pieces, index, stone);

      if (result.status === "replaced") {
        return { pieces: result.pieces, stoneReplacementStatus: result.status };
      }

      return { stoneReplacementStatus: result.status };
    }),
    replacePlate: (plate) => set(({ pieces }) => {
      const result = replaceLogoPlate(pieces, plate);

      if (result.status === "replaced") {
        return { pieces: result.pieces, replacementStatus: result.status };
      }

      return { replacementStatus: result.status };
    }),
  }));
}
