import { createStore } from "zustand/vanilla";
import { replaceLogoPlate, type BraceletPiece, type LogoPlate, type Stone } from "../domain/replaceLogoPlate";
import { replaceStone } from "../domain/replaceStone";
import { swapStones } from "../domain/swapStones";
import { applyStonePattern, type StonePattern } from "../domain/applyStonePattern";
import { isWristSizeCm, type WristSizeCm } from "../domain/wristSize";
import { buildWristSizeReference } from "../domain/wristSizeReferences";
import { insertStone, removeStoneAt, type StoneInsertionPosition } from "../domain/editStoneCount";

interface BraceletState {
  readonly pieces: readonly BraceletPiece[];
  readonly stoneDiameterMm: Stone["diameterMm"];
  readonly stoneCountStatus: ReturnType<typeof insertStone>["status"] | null;
  addStone: (stone: Stone, position?: StoneInsertionPosition) => void;
  removeSelectedStone: () => void;
  readonly wristSizeCm: WristSizeCm | null;
  setWristSize: (value: number) => void;
  loadWristReference: (stone: Stone) => void;
  readonly selectedStoneIndex: number | null;
  readonly patternStatus: ReturnType<typeof applyStonePattern>["status"] | null;
  applyPattern: (pattern: StonePattern) => void;
  readonly swapStatus: ReturnType<typeof swapStones>["status"] | null;
  selectStone: (index: number) => void;
  swapStones: (from: number, to: number) => boolean;
  readonly replacementStatus: ReturnType<typeof replaceLogoPlate>["status"] | null;
  readonly stoneReplacementStatus: ReturnType<typeof replaceStone>["status"] | null;
  replacePlate: (plate: LogoPlate) => void;
  replaceStone: (index: number, stone: Stone) => void;
}

export function createBraceletStore(initialPieces: readonly BraceletPiece[]) {
  return createStore<BraceletState>()((set, get) => ({
    pieces: initialPieces,
    stoneDiameterMm: initialPieces.find((piece) => piece.kind === "stone")?.diameterMm ?? 8,
    stoneCountStatus: null,
    addStone: (stone, position = "end") => set(({ pieces, stoneDiameterMm, selectedStoneIndex }) => {
      const result = insertStone(pieces, stone, stoneDiameterMm, position, selectedStoneIndex);
      if (result.status !== "added") return { stoneCountStatus: result.status };

      return {
        pieces: result.pieces,
        selectedStoneIndex: result.index,
        stoneCountStatus: result.status,
      };
    }),
    removeSelectedStone: () => set(({ pieces, selectedStoneIndex }) => {
      const result = removeStoneAt(pieces, selectedStoneIndex);
      if (result.status !== "removed") return { stoneCountStatus: result.status };

      return { pieces: result.pieces, selectedStoneIndex: null, stoneCountStatus: result.status };
    }),
    wristSizeCm: null,
    loadWristReference: (stone) => set((state) => {
      const pieces = buildWristSizeReference(state.wristSizeCm, stone);
      if (!pieces) return state;

      return {
        pieces, stoneDiameterMm: stone.diameterMm, stoneCountStatus: null,
        selectedStoneIndex: null, patternStatus: null, swapStatus: null,
        replacementStatus: null, stoneReplacementStatus: null,
      };
    }),
    setWristSize: (value) => {
      if (isWristSizeCm(value)) set({ wristSizeCm: value });
    },
    selectedStoneIndex: null,
    patternStatus: null,
    applyPattern: (pattern) => set(({ pieces }) => {
      const result = applyStonePattern(pieces, pattern);
      if (result.status !== "applied") return { patternStatus: result.status };

      return { pieces: result.pieces, patternStatus: result.status };
    }),
    swapStatus: null,
    selectStone: (index) => set((state) => state.pieces[index]?.kind === "stone"
      ? { selectedStoneIndex: index }
      : state),
    swapStones: (from, to) => {
      const { pieces, selectedStoneIndex } = get();
      const result = swapStones(pieces, from, to);
      if (result.status !== "swapped") {
        set({ swapStatus: result.status });
        return false;
      }

      let nextSelection = selectedStoneIndex;
      if (selectedStoneIndex === from) nextSelection = to;
      else if (selectedStoneIndex === to) nextSelection = from;

      set({ pieces: result.pieces, selectedStoneIndex: nextSelection, swapStatus: result.status });
      return true;
    },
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
