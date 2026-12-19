import { useState } from "react";
import { useStore } from "zustand";
import { createBraceletStore } from "../application/braceletStore";
import { demoStoneByName, demoStoneMaterialsFor } from "../catalog/demoStoneCatalog";
import type { Stone } from "../domain/replaceLogoPlate";
import { isWristSizeCm, wristSizesCm, type WristSizeCm } from "../domain/wristSize";
import { buildWristSizeReference } from "../domain/wristSizeReferences";
import { findWristSizeEstimate } from "../domain/wristSizeEstimates";
import { BraceletDemo } from "./BraceletDemo";
import styles from "./BraceletDemo.module.scss";

function BraceletMeasurements({ store, onConfigured, verifiedFit }: {
  readonly store: ReturnType<typeof createBraceletStore>;
  readonly onConfigured: () => void;
  readonly verifiedFit: boolean;
}) {
  const wristSizeCm = useStore(store, (state) => state.wristSizeCm);
  const stoneDiameterMm = useStore(store, (state) => state.stoneDiameterMm);
  const loadEstimatedBracelet = useStore(store, (state) => state.loadEstimatedBracelet);
  const [size, setSize] = useState(wristSizeCm);
  const [diameter, setDiameter] = useState<Stone["diameterMm"] | null>(
    wristSizeCm === null ? null : stoneDiameterMm,
  );
  const estimate = size === null || diameter === null ? undefined : findWristSizeEstimate(size, diameter);
  function updateMeasurements(nextSize: WristSizeCm | null, nextDiameter: Stone["diameterMm"] | null) {
    setSize(nextSize);
    setDiameter(nextDiameter);
    if (nextSize === null || nextDiameter === null ||
      (nextSize === wristSizeCm && nextDiameter === stoneDiameterMm)) return;
    loadEstimatedBracelet(demoStoneByName("Jade", nextDiameter), nextSize);
    onConfigured();
  }

  return (
    <section className={`${styles.sizing} ${styles.measurements}`} aria-labelledby="builder-measurements">
      <h2 id="builder-measurements">Medidas de la pulsera</h2>
      {wristSizeCm !== null && <p>Elegir otra combinación disponible reinicia la pulsera con sus piedras iniciales.</p>}
      <div className={styles.measurementOptions}>
        <div className={styles.summaryCard}>
          <label htmlFor="builder-wrist-size">Circunferencia de muñeca</label>
          <select id="builder-wrist-size" value={size ?? ""} onChange={(event) => {
            const value = Number(event.currentTarget.value);
            if (isWristSizeCm(value)) updateMeasurements(value, diameter);
          }}>
            <option value="" disabled>Selecciona una medida</option>
            {wristSizesCm.map((value) => <option key={value} value={value}>{value} cm</option>)}
          </select>
        </div>
        <div className={styles.summaryCard}>
          <label htmlFor="builder-stone-size">Tamaño de piedra</label>
          <select id="builder-stone-size" value={diameter ?? ""} onChange={(event) => {
            const value = Number(event.currentTarget.value);
            if (value === 8 || value === 10) updateMeasurements(size, value);
          }}>
            <option value="" disabled>Selecciona un tamaño</option>
            <option value="8">Piedra pequeña · 8 mm</option>
            <option value="10">Piedra grande · 10 mm</option>
          </select>
        </div>
      </div>
      <p role="status">
        {estimate && (
          `Configuración inicial: ${estimate.stoneCount} piezas de ${diameter} mm y placa chica. ` +
          (verifiedFit ? "El diseño actual coincide con una muestra física en cantidad, diámetro y placa."
            : "Ajuste pendiente de verificar para esta configuración.")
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
      renderSizing={(onConfigured, verifiedFit) => <BraceletMeasurements store={store} onConfigured={onConfigured} verifiedFit={verifiedFit} />} />
  );
}
