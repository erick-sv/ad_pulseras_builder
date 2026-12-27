import { prefersDarkTheme } from "./builderTheme";
import { useEffect, useState } from "react";
import { useStore } from "zustand";
import { createBraceletStore } from "../application/braceletStore";
import { createPreviewBracelet, paletteKey } from "../catalog/previewBracelet";
import { loadStoneCatalog, type StoneMaterial } from "../catalog/stoneCatalog";
import type { Stone } from "../domain/replaceLogoPlate";
import { isWristSizeCm, wristSizesCm, type WristSizeCm } from "../domain/wristSize";
import { findWristSizeEstimate } from "../domain/wristSizeEstimates";
import { BraceletDemo } from "./BraceletDemo";
import styles from "./BraceletDemo.module.scss";

function BraceletMeasurements({ store, catalog, onConfigured, verifiedFit }: {
  readonly store: ReturnType<typeof createBraceletStore>;
  readonly catalog: readonly StoneMaterial[];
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
    const initial = catalog.find(({ stone }) => stone.diameterMm === nextDiameter);
    if (!initial) return;
    loadEstimatedBracelet(initial.stone, nextSize);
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
            <option value="8" disabled={!catalog.some(({ stone }) => stone.diameterMm === 8)}>Piedra pequeña · 8 mm</option>
            <option value="10" disabled={!catalog.some(({ stone }) => stone.diameterMm === 10)}>Piedra grande · 10 mm</option>
          </select>
        </div>
      </div>
      <p role="status">
        {estimate && (
          `Configuración inicial: ${estimate.stoneCount} piezas de ${diameter} mm y Plata .925 8mm. ` +
          (verifiedFit ? "El diseño actual coincide con una muestra física en cantidad, diámetro y pieza con logotipo."
            : "Ajuste pendiente de verificar para esta configuración.")
        )}
      </p>
    </section>
  );
}

const previewKey = "ad-bracelet-preview-palette-v1";

function lastPalette() {
  try {
    return sessionStorage.getItem(previewKey) ?? "";
  } catch {
    return "";
  }
}

function ConfiguredBuilder({ catalog }: { readonly catalog: readonly StoneMaterial[] }) {
  const [store] = useState(() => createBraceletStore([]));
  const [previewPieces] = useState(() => createPreviewBracelet(catalog, Math.random, lastPalette()));
  useEffect(() => {
    const [, ...stones] = previewPieces;
    try {
      sessionStorage.setItem(previewKey, paletteKey(stones));
    } catch {
      // Storage is optional. The viewer must also start in restricted browsers.
    }
  }, [previewPieces]);

  return (
    <BraceletDemo braceletStore={store} catalog={catalog} catalogLabel="Materiales AD" previewPieces={previewPieces}
      renderSizing={(onConfigured, verifiedFit) => <BraceletMeasurements store={store} catalog={catalog} onConfigured={onConfigured} verifiedFit={verifiedFit} />} />
  );
}

export function BraceletBuilder() {
  const [dark] = useState(prefersDarkTheme);
  const [catalog, setCatalog] = useState<readonly StoneMaterial[]>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    loadStoneCatalog(controller.signal).then((materials) => {
      if (!controller.signal.aborted) setCatalog(materials);
    }).catch(() => {
      if (!controller.signal.aborted) setError(true);
    });
    return () => controller.abort();
  }, [attempt]);

  if (catalog) return <ConfiguredBuilder catalog={catalog} />;
  return (
    <main className={styles.page} data-theme={dark ? "dark" : "light"}>
      <h1>Make it real</h1>
      <p role="status">{error ? "No se pudo cargar el catálogo de materiales." : "Cargando materiales de AD…"}</p>
      {error && <button type="button" className={styles.renderButton} onClick={() => {
        setError(false);
        setAttempt((current) => current + 1);
      }}>Reintentar</button>}
    </main>
  );
}
