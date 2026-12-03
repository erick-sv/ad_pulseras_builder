import { useStore } from "zustand";
import { createBraceletStore } from "../application/braceletStore";
import type { LogoPlate, Stone } from "../domain/replaceLogoPlate";
import { BraceletViewer } from "../engine/BraceletViewer";
import { BraceletPieceList } from "./BraceletPieceList";

const demoDimensions = [12, 8, 2] as const;
const plates: readonly [LogoPlate, LogoPlate] = [
  { kind: "logo-plate", name: "Placa con logotipo A", dimensionsMm: demoDimensions },
  { kind: "logo-plate", name: "Placa con logotipo B", dimensionsMm: demoDimensions },
];

const plateColors = { [plates[0].name]: "#C6A66B", [plates[1].name]: "#A8C2D6" };

const stones = [
  { kind: "stone", name: "Verde bosque", diameterMm: 8 },
  { kind: "stone", name: "Terracota", diameterMm: 8 },
] as const satisfies readonly [Stone, Stone];

const stoneColors = {
  [stones[0].name]: "#51635c",
  [stones[1].name]: "#a04b39",
};

const braceletStore = createBraceletStore([stones[0], plates[0], stones[0]]);

const stoneMessages = {
  replaced: "Material de la cuenta actualizado.",
  "invalid-stone": "Selecciona una cuenta de la pulsera.",
  "different-diameter": "El material de demostración debe conservar el diámetro de la cuenta.",
};

const messages = {
  replaced: "Placa reemplazada.",
  "invalid-plate-count": "La pulsera debe tener exactamente una placa con logotipo.",
  "different-dimensions": "La variante debe tener las mismas dimensiones que la placa actual.",
};

export function BraceletDemo() {
  const selectedStoneIndex = useStore(braceletStore, (state) => state.selectedStoneIndex);
  const selectStone = useStore(braceletStore, (state) => state.selectStone);
  const swapStones = useStore(braceletStore, (state) => state.swapStones);
  const swapStatus = useStore(braceletStore, (state) => state.swapStatus);
  const pieces = useStore(braceletStore, (state) => state.pieces);
  const status = useStore(braceletStore, (state) => state.replacementStatus);
  const replacePlate = useStore(braceletStore, (state) => state.replacePlate);
  const replaceStone = useStore(braceletStore, (state) => state.replaceStone);
  const stoneStatus = useStore(braceletStore, (state) => state.stoneReplacementStatus);
  const selectedStone = selectedStoneIndex === null ? undefined : pieces[selectedStoneIndex];

  return (
    <main>
      <h1>Configurador de pulseras</h1>
      <p>Pulsera de demostración. Talla y viabilidad de fabricación sin verificar.</p>
      <BraceletViewer
        pieces={pieces}
        plateColors={plateColors}
        stoneColors={stoneColors}
        selectedStoneIndex={selectedStoneIndex}
        onSelectStone={selectStone}
      />
      <section aria-labelledby="bracelet-pieces">
        <h2 id="bracelet-pieces">Piezas de la pulsera</h2>
        <p>Arrastra una cuenta sobre otra o usa las flechas con el botón Mover enfocado.</p>
        <BraceletPieceList
          pieces={pieces}
          selectedStoneIndex={selectedStoneIndex}
          onSelectStone={selectStone}
          onSwapStones={swapStones}
        />
        <p role="status">
          {swapStatus === "swapped" && "Cuentas intercambiadas."}
          {swapStatus === "different-diameter" && "Solo se pueden intercambiar cuentas del mismo diámetro."}
        </p>
      </section>
      <fieldset disabled={selectedStone?.kind !== "stone"}>
        <legend>Material de la cuenta</legend>
        {stones.map((stone) => (
          <button
            key={stone.name}
            type="button"
            disabled={selectedStone === stone}
            onClick={() => {
              if (selectedStoneIndex !== null) replaceStone(selectedStoneIndex, stone);
            }}
          >
            Usar {stone.name.toLowerCase()}
          </button>
        ))}
      </fieldset>
      <p role="status">{stoneStatus === null ? "" : stoneMessages[stoneStatus]}</p>
      <fieldset>
        <legend>Reemplazar placa con logotipo</legend>
        {plates.map((plate) => (
          <button
            key={plate.name}
            type="button"
            disabled={pieces.includes(plate)}
            onClick={() => replacePlate(plate)}
          >
            Usar {plate.name.toLowerCase()}
          </button>
        ))}
      </fieldset>
      <p role="status">{status === null ? "" : messages[status]}</p>
    </main>
  );
}
