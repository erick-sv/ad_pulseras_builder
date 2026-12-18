import { useState } from "react";
import { useStore } from "zustand";
import { createBraceletStore } from "../application/braceletStore";
import { demoStoneByName } from "../catalog/demoStoneCatalog";
import type { Stone } from "../domain/replaceLogoPlate";
import { isWristSizeCm, wristSizesCm } from "../domain/wristSize";
import { findWristSizeReference } from "../domain/wristSizeReferences";
import { BraceletDemo } from "./BraceletDemo";
import styles from "./BraceletDemo.module.scss";

function BraceletMeasurements({ store }: {
  readonly store: ReturnType<typeof createBraceletStore>;
}) {
  const wristSizeCm = useStore(store, (state) => state.wristSizeCm);
  const stoneDiameterMm = useStore(store, (state) => state.stoneDiameterMm);
  const loadWristReference = useStore(store, (state) => state.loadWristReference);
  const [size, setSize] = useState(wristSizeCm);
  const [diameter, setDiameter] = useState<Stone["diameterMm"] | null>(
    wristSizeCm === null ? null : stoneDiameterMm,
  );
  const reference = diameter === null ? undefined : findWristSizeReference(size, diameter);
  const unchanged = wristSizeCm !== null && size === wristSizeCm && diameter === stoneDiameterMm;

  return (
    <form className={styles.sizing} onSubmit={(event) => {
      event.preventDefault();
      if (!reference || unchanged) return;
      if (wristSizeCm !== null &&
        !window.confirm("¿Reemplazar tu diseño por una pulsera con las nuevas medidas?")) return;

      loadWristReference(demoStoneByName("Jade", reference.stoneDiameterMm), reference.wristCm);
    }}>
      <h2>Medidas de la pulsera</h2>
      <label htmlFor="builder-wrist-size">Circunferencia de muñeca</label>
      <select id="builder-wrist-size" value={size ?? ""} onChange={(event) => {
        const value = Number(event.currentTarget.value);
        if (isWristSizeCm(value)) setSize(value);
      }}>
        <option value="" disabled>Selecciona una medida</option>
        {wristSizesCm.map((value) => <option key={value} value={value}>{value} cm</option>)}
      </select>
      <label htmlFor="builder-stone-size">Tamaño de piedra</label>
      <select id="builder-stone-size" value={diameter ?? ""} onChange={(event) => {
        const value = Number(event.currentTarget.value);
        if (value === 8 || value === 10) setDiameter(value);
      }}>
        <option value="" disabled>Selecciona un tamaño</option>
        <option value="8">Piedra pequeña · 8 mm</option>
        <option value="10">Piedra grande · 10 mm</option>
      </select>
      <p role="status">
        {reference && `${reference.stoneCount} cuentas de ${reference.stoneDiameterMm} mm y una placa ${reference.plate}.`}
        {!reference && size !== null && diameter !== null && "Esta combinación todavía no está disponible."}
      </p>
      <button type="submit" disabled={!reference || unchanged}>
        {wristSizeCm === null ? "Crear pulsera" : "Cambiar medidas"}
      </button>
    </form>
  );
}

export function BraceletBuilder() {
  const [store] = useState(() => createBraceletStore([]));
  const wristSizeCm = useStore(store, (state) => state.wristSizeCm);
  const sizing = <BraceletMeasurements store={store} />;

  if (wristSizeCm !== null) return <BraceletDemo braceletStore={store} sizing={sizing} />;

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>Configurador de pulseras</h1>
      </header>
      <section className={styles.editor}>{sizing}</section>
    </main>
  );
}
