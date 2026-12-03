import { createStore } from "zustand/vanilla";
import { replaceLogoPlate, type BraceletPiece, type LogoPlate, type Stone } from "../domain/replaceLogoPlate";
import { replaceStone } from "../domain/replaceStone";
import { swapStones } from "../domain/swapStones";

interface BraceletState {
  readonly pieces: readonly BraceletPiece[];
  readonly selectedStoneIndex: number | null;
  readonly swapStatus: ReturnType<typeof swapStones>["status"] | null;
  selectStone: (index: number) => void;
  swapStones: (from: number, to: number) => void;
  readonly replacementStatus: ReturnType<typeof replaceLogoPlate>["status"] | null;
  readonly stoneReplacementStatus: ReturnType<typeof replaceStone>["status"] | null;
  replacePlate: (plate: LogoPlate) => void;
  replaceStone: (index: number, stone: Stone) => void;
}

export function createBraceletStore(initialPieces: readonly BraceletPiece[]) {
  return createStore<BraceletState>()((set) => ({
    pieces: initialPieces,
    selectedStoneIndex: null,
    swapStatus: null,
    selectStone: (index) => set((state) => state.pieces[index]?.kind === "stone"
      ? { selectedStoneIndex: index }
      : state),
    swapStones: (from, to) => set(({ pieces, selectedStoneIndex }) => {
      const result = swapStones(pieces, from, to);
      if (result.status !== "swapped") return { swapStatus: result.status };

      let nextSelection = selectedStoneIndex;
      if (selectedStoneIndex === from) nextSelection = to;
      else if (selectedStoneIndex === to) nextSelection = from;

      return { pieces: result.pieces, selectedStoneIndex: nextSelection, swapStatus: result.status };
    }),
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
