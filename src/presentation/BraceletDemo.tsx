import { useState } from "react";
import { useStore } from "zustand";
import { createBraceletStore } from "../application/braceletStore";
import type { LogoPlate } from "../domain/replaceLogoPlate";
import { BraceletViewer } from "../engine/BraceletViewer";
import styles from "./BraceletDemo.module.scss";

const demoDimensions = [12, 8, 2] as const;
const plates: readonly [LogoPlate, LogoPlate] = [
  { kind: "logo-plate", name: "Placa con logotipo A", dimensionsMm: demoDimensions },
  { kind: "logo-plate", name: "Placa con logotipo B", dimensionsMm: demoDimensions },
];

const plateColors = { [plates[0].name]: "#C6A66B", [plates[1].name]: "#A8C2D6" };

const braceletStore = createBraceletStore([
  { kind: "stone", name: "Cuenta de demostración" },
  plates[0],
  { kind: "stone", name: "Cuenta de demostración" },
]);

const messages = {
  replaced: "Placa reemplazada.",
  "invalid-plate-count": "La pulsera debe tener exactamente una placa con logotipo.",
  "different-dimensions": "La variante debe tener las mismas dimensiones que la placa actual.",
};

export function BraceletDemo() {
  const [selectedStoneIndex, setSelectedStoneIndex] = useState<number | null>(null);
  const pieces = useStore(braceletStore, (state) => state.pieces);
  const status = useStore(braceletStore, (state) => state.replacementStatus);
  const replacePlate = useStore(braceletStore, (state) => state.replacePlate);

  return (
    <main>
      <h1>Configurador de pulseras</h1>
      <p>Pulsera de demostración. Talla y viabilidad de fabricación sin verificar.</p>
      <BraceletViewer
        pieces={pieces}
        plateColors={plateColors}
        selectedStoneIndex={selectedStoneIndex}
        onSelectStone={setSelectedStoneIndex}
      />
      <section aria-labelledby="bracelet-pieces">
        <h2 id="bracelet-pieces">Piezas de la pulsera</h2>
        <ol>
          {pieces.map((piece, index) => (
            <li key={index}>
              {piece.kind === "stone" ? (
                <button
                  className={styles.stone}
                  type="button"
                  aria-pressed={selectedStoneIndex === index}
                  onClick={() => setSelectedStoneIndex(index)}
                >
                  {piece.name} · Pieza {index + 1}
                </button>
              ) : piece.name}
            </li>
          ))}
        </ol>
      </section>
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
