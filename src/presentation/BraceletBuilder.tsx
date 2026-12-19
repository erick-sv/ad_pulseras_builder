import { useState } from "react";
import { useStore } from "zustand";
import { createBraceletStore } from "../application/braceletStore";
import { demoStoneByName, demoStoneMaterialsFor } from "../catalog/demoStoneCatalog";
import { logoPlates, type Stone } from "../domain/replaceLogoPlate";
import { isWristSizeCm, wristSizesCm, type WristSizeCm } from "../domain/wristSize";
import { buildWristSizeReference, findWristSizeReference } from "../domain/wristSizeReferences";
import { BraceletDemo } from "./BraceletDemo";
import styles from "./BraceletDemo.module.scss";

function BraceletMeasurements({ store, onConfigured }: {
  readonly store: ReturnType<typeof createBraceletStore>;
  readonly onConfigured: () => void;
}) {
  const wristSizeCm = useStore(store, (state) => state.wristSizeCm);
  const stoneDiameterMm = useStore(store, (state) => state.stoneDiameterMm);
  const loadWristReference = useStore(store, (state) => state.loadWristReference);
  const [size, setSize] = useState(wristSizeCm);
  const [diameter, setDiameter] = useState<Stone["diameterMm"] | null>(
    wristSizeCm === null ? null : stoneDiameterMm,
  );
  const reference = diameter === null ? undefined : findWristSizeReference(size, diameter);
  function updateMeasurements(nextSize: WristSizeCm | null, nextDiameter: Stone["diameterMm"] | null) {
    setSize(nextSize);
    setDiameter(nextDiameter);
    if (nextDiameter === null || (nextSize === wristSizeCm && nextDiameter === stoneDiameterMm)) return;
    const sample = findWristSizeReference(nextSize, nextDiameter);
    if (!sample) return;
    loadWristReference(demoStoneByName("Jade", sample.stoneDiameterMm), sample.wristCm, logoPlates.chica);
    onConfigured();
  }

  return (
    <section className={styles.sizing} aria-labelledby="builder-measurements">
      <h2 id="builder-measurements">Medidas de la pulsera</h2>
      {wristSizeCm !== null && <p>Elegir otra combinación disponible reinicia la pulsera con sus piedras iniciales.</p>}
      <label htmlFor="builder-wrist-size">Circunferencia de muñeca</label>
      <select id="builder-wrist-size" value={size ?? ""} onChange={(event) => {
        const value = Number(event.currentTarget.value);
        if (isWristSizeCm(value)) updateMeasurements(value, diameter);
      }}>
        <option value="" disabled>Selecciona una medida</option>
        {wristSizesCm.map((value) => <option key={value} value={value}>{value} cm</option>)}
      </select>
      <label htmlFor="builder-stone-size">Tamaño de piedra</label>
      <select id="builder-stone-size" value={diameter ?? ""} onChange={(event) => {
        const value = Number(event.currentTarget.value);
        if (value === 8 || value === 10) updateMeasurements(size, value);
      }}>
        <option value="" disabled>Selecciona un tamaño</option>
        <option value="8">Piedra pequeña · 8 mm</option>
        <option value="10">Piedra grande · 10 mm</option>
      </select>
      <p role="status">
        {reference && `${reference.stoneCount} cuentas de ${reference.stoneDiameterMm} mm. Placa chica incluida.`}
        {!reference && size !== null && diameter !== null && (
          wristSizeCm === null ? "Esta combinación todavía no está disponible." :
            `Esta combinación todavía no está disponible. Tu pulsera sigue en ${wristSizeCm} cm con piedras de ${stoneDiameterMm} mm.`
        )}
      </p>
    </section>
  );
}

export function BraceletBuilder() {
  const [store] = useState(() => createBraceletStore([]));
  const [previewPieces] = useState(() => {
    const materials = [...demoStoneMaterialsFor(8)];
    const palette = Array.from({ length: 3 }, () => {
      const index = Math.floor(Math.random() * materials.length);
      return materials.splice(index, 1)[0].stone;
    });
    const sample = buildWristSizeReference(15, palette[0]) ?? [];
    let index = 0;
    return sample.map((piece) => piece.kind === "stone" ? palette[index++ % palette.length] : piece);
  });

  return (
    <BraceletDemo braceletStore={store} previewPieces={previewPieces}
      renderSizing={(onConfigured) => <BraceletMeasurements store={store} onConfigured={onConfigured} />} />
  );
}
