import { createStore } from "zustand/vanilla";
import { replaceLogoPlate, type BraceletPiece, type LogoPlate } from "../domain/replaceLogoPlate";

interface BraceletState {
  readonly pieces: readonly BraceletPiece[];
  readonly replacementStatus: ReturnType<typeof replaceLogoPlate>["status"] | null;
  replacePlate: (plate: LogoPlate) => void;
}

export function createBraceletStore(initialPieces: readonly BraceletPiece[]) {
  return createStore<BraceletState>()((set) => ({
    pieces: initialPieces,
    replacementStatus: null,
    replacePlate: (plate) => set(({ pieces }) => {
      const result = replaceLogoPlate(pieces, plate);

      if (result.status === "replaced") {
        return { pieces: result.pieces, replacementStatus: result.status };
      }

      return { replacementStatus: result.status };
    }),
  }));
}
