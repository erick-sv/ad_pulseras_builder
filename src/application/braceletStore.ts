import { createStore } from "zustand/vanilla";
import { replaceLogoPlate, type BraceletPiece, type LogoPlate, type Stone } from "../domain/replaceLogoPlate";
import { changeStoneDiameter } from "../domain/changeStoneDiameter";
import { replaceStone } from "../domain/replaceStone";
import { swapStones } from "../domain/swapStones";
import { applyStonePattern, mirrorStonePattern, type StonePattern } from "../domain/applyStonePattern";
import { isWristSizeCm, type WristSizeCm } from "../domain/wristSize";
import { buildWristSizeReference } from "../domain/wristSizeReferences";
import { buildEstimatedBracelet } from "../domain/wristSizeEstimates";
import { insertStone, removeStoneAt, type StoneInsertionPosition } from "../domain/editStoneCount";

interface StoneSnapshot {
  readonly pieces: readonly BraceletPiece[];
  readonly selectedStoneIndex: number | null;
}

interface StoneEdit {
  readonly before: StoneSnapshot;
  readonly after: StoneSnapshot;
}

interface StoneHistory {
  readonly undo: readonly StoneEdit[];
  readonly redo: readonly StoneEdit[];
}

const emptyHistory: StoneHistory = { undo: [], redo: [] };

function recordEdit(history: StoneHistory, before: StoneSnapshot, after: StoneSnapshot) {
  return { undo: [...history.undo, { before, after }], redo: [] };
}

function historyAfterOtherEdit(state: BraceletState, pieces: readonly BraceletPiece[]) {
  const unchanged = pieces.length === state.pieces.length &&
    pieces.every((piece, index) => piece === state.pieces[index]);
  return unchanged ? state.stoneHistory : emptyHistory;
}

interface BraceletState {
  readonly pieces: readonly BraceletPiece[];
  readonly stoneDiameterMm: Stone["diameterMm"];
  setStoneDiameter: (value: number) => void;
  readonly stoneCountStatus: ReturnType<typeof insertStone>["status"] | "undone" | "redone" | null;
  readonly stoneHistory: StoneHistory;
  undoStoneEdit: () => void;
  redoStoneEdit: () => void;
  addStone: (stone: Stone, position?: StoneInsertionPosition) => void;
  removeSelectedStone: () => void;
  readonly wristSizeCm: WristSizeCm | null;
  setWristSize: (value: number) => void;
  loadWristReference: (stone: Stone, size?: WristSizeCm, initialPlate?: LogoPlate) => void;
  loadEstimatedBracelet: (stone: Stone, size: WristSizeCm) => void;
  readonly selectedStoneIndex: number | null;
  readonly patternStatus: ReturnType<typeof applyStonePattern>["status"] | null;
  applyPattern: (pattern: StonePattern) => void;
  mirrorPattern: (sourceIndex: number | null) => void;
  readonly swapStatus: ReturnType<typeof swapStones>["status"] | null;
  selectStone: (index: number) => void;
  swapStones: (from: number, to: number) => boolean;
  readonly replacementStatus: ReturnType<typeof replaceLogoPlate>["status"] | null;
  readonly stoneReplacementStatus: ReturnType<typeof replaceStone>["status"] | null;
  replacePlate: (plate: LogoPlate) => void;
  replaceStone: (index: number, stone: Stone) => void;
}

function loadedDesign(pieces: readonly BraceletPiece[], wristSizeCm: WristSizeCm | null, stoneDiameterMm: Stone["diameterMm"]) {
  return {
    pieces, wristSizeCm, stoneDiameterMm, stoneCountStatus: null, stoneHistory: emptyHistory,
    selectedStoneIndex: null, patternStatus: null, swapStatus: null,
    replacementStatus: null, stoneReplacementStatus: null,
  };
}

export function createBraceletStore(initialPieces: readonly BraceletPiece[]) {
  return createStore<BraceletState>()((set, get) => ({
    pieces: initialPieces,
    stoneDiameterMm: initialPieces.find((piece) => piece.kind === "stone")?.diameterMm ?? 8,
    setStoneDiameter: (value) => set((state) => {
      const result = changeStoneDiameter(state.pieces, state.stoneDiameterMm, value);
      if (result.status !== "changed") return state;

      return {
        pieces: result.pieces,
        stoneDiameterMm: result.diameterMm,
        stoneHistory: emptyHistory,
        stoneCountStatus: null,
        stoneReplacementStatus: null,
        patternStatus: null,
        swapStatus: null,
      };
    }),
    stoneCountStatus: null,
    stoneHistory: emptyHistory,
    undoStoneEdit: () => set((state) => {
      const { undo, redo } = state.stoneHistory;
      const edit = undo.at(-1);
      if (!edit) return state;

      return {
        ...edit.before,
        stoneHistory: { undo: undo.slice(0, -1), redo: [...redo, edit] },
        stoneCountStatus: "undone",
      };
    }),
    redoStoneEdit: () => set((state) => {
      const { undo, redo } = state.stoneHistory;
      const edit = redo.at(-1);
      if (!edit) return state;

      return {
        ...edit.after,
        stoneHistory: { undo: [...undo, edit], redo: redo.slice(0, -1) },
        stoneCountStatus: "redone",
      };
    }),
    addStone: (stone, position = "end") => set(({ pieces, stoneDiameterMm, selectedStoneIndex, stoneHistory }) => {
      const result = insertStone(pieces, stone, stoneDiameterMm, position, selectedStoneIndex);
      if (result.status !== "added") return { stoneCountStatus: result.status };

      const after = { pieces: result.pieces, selectedStoneIndex: result.index };
      return { ...after, stoneHistory: recordEdit(stoneHistory, { pieces, selectedStoneIndex }, after), stoneCountStatus: result.status };
    }),
    removeSelectedStone: () => set(({ pieces, selectedStoneIndex, stoneHistory }) => {
      const result = removeStoneAt(pieces, selectedStoneIndex);
      if (result.status !== "removed") return { stoneCountStatus: result.status };

      const after = { pieces: result.pieces, selectedStoneIndex: null };
      return { ...after, stoneHistory: recordEdit(stoneHistory, { pieces, selectedStoneIndex }, after), stoneCountStatus: result.status };
    }),
    wristSizeCm: null,
    loadWristReference: (stone, size, initialPlate) => set((state) => {
      const wristSizeCm = size ?? state.wristSizeCm;
      const samplePieces = buildWristSizeReference(wristSizeCm, stone);
      if (!samplePieces) return state;
      const plate = initialPlate && replaceLogoPlate(samplePieces, initialPlate);
      const pieces = plate?.status === "replaced" ? plate.pieces : samplePieces;

      return loadedDesign(pieces, wristSizeCm, stone.diameterMm);
    }),
    loadEstimatedBracelet: (stone, size) => set((state) => {
      const pieces = buildEstimatedBracelet(size, stone);
      return pieces ? loadedDesign(pieces, size, stone.diameterMm) : state;
    }),
    setWristSize: (value) => {
      if (isWristSizeCm(value)) set({ wristSizeCm: value });
    },
    selectedStoneIndex: null,
    patternStatus: null,
    applyPattern: (pattern) => set((state) => {
      const result = applyStonePattern(state.pieces, pattern);
      if (result.status !== "applied") return { patternStatus: result.status };

      return { pieces: result.pieces, patternStatus: result.status, stoneHistory: historyAfterOtherEdit(state, result.pieces) };
    }),
    mirrorPattern: (sourceIndex) => set((state) => {
      const result = mirrorStonePattern(state.pieces, sourceIndex);
      if (result.status !== "applied") return { patternStatus: result.status };

      return { pieces: result.pieces, patternStatus: null, stoneHistory: historyAfterOtherEdit(state, result.pieces) };
    }),
    swapStatus: null,
    selectStone: (index) => set((state) => state.pieces[index]?.kind === "stone"
      ? { selectedStoneIndex: index }
      : state),
    swapStones: (from, to) => {
      const state = get();
      const { pieces, selectedStoneIndex } = state;
      const result = swapStones(pieces, from, to);
      if (result.status !== "swapped") {
        set({ swapStatus: result.status });
        return false;
      }

      let nextSelection = selectedStoneIndex;
      if (selectedStoneIndex === from) nextSelection = to;
      else if (selectedStoneIndex === to) nextSelection = from;

      set({ pieces: result.pieces, selectedStoneIndex: nextSelection, swapStatus: result.status, stoneHistory: historyAfterOtherEdit(state, result.pieces) });
      return true;
    },
    replacementStatus: null,
    stoneReplacementStatus: null,
    replaceStone: (index, stone) => set((state) => {
      const result = replaceStone(state.pieces, index, stone);

      if (result.status === "replaced") {
        return { pieces: result.pieces, stoneReplacementStatus: result.status, stoneHistory: historyAfterOtherEdit(state, result.pieces) };
      }

      return { stoneReplacementStatus: result.status };
    }),
    replacePlate: (plate) => set((state) => {
      const result = replaceLogoPlate(state.pieces, plate);
      if (result.status === "unchanged") return state;

      if (result.status === "replaced") {
        return { pieces: result.pieces, replacementStatus: result.status, stoneHistory: historyAfterOtherEdit(state, result.pieces) };
      }

      return { replacementStatus: result.status };
    }),
  }));
}
