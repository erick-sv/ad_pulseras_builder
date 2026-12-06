import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useStore } from "zustand";
import { demoStoneCatalog, demoStoneColors, demoStoneMaterialsFor } from "../catalog/demoStoneCatalog";
import { createBraceletStore } from "../application/braceletStore";
import type { StoneInsertionPosition } from "../domain/editStoneCount";
import type { LogoPlate } from "../domain/replaceLogoPlate";
import { wristSizesCm } from "../domain/wristSize";
import { findWristSizeReference } from "../domain/wristSizeReferences";
import { BraceletViewer } from "../engine/BraceletViewer";
import { BraceletPieceList } from "./BraceletPieceList";
import { StoneDiameterControl } from "./StoneDiameterControl";
import { BraceletSummary } from "./BraceletSummary";
import styles from "./BraceletDemo.module.scss";

const demoDimensions = [12, 8, 2] as const;
const plates: readonly [LogoPlate, LogoPlate] = [
  { kind: "logo-plate", name: "Placa con logotipo A", dimensionsMm: demoDimensions },
  { kind: "logo-plate", name: "Placa con logotipo B", dimensionsMm: demoDimensions },
];

const plateColors = { [plates[0].name]: "#C6A66B", [plates[1].name]: "#A8C2D6" };

const defaultStone = demoStoneCatalog[0].stone;
const braceletStore = createBraceletStore([defaultStone, plates[0], defaultStone]);

const patternMessages = {
  applied: "Patrón aplicado.",
  "invalid-plate-count": "El patrón requiere exactamente una placa con logotipo.",
  "no-stones": "Agrega cuentas antes de aplicar un patrón.",
  "different-diameter": "El patrón debe conservar el diámetro de cada cuenta.",
};

const stoneCountMessages = {
  added: "Cuenta agregada.",
  removed: "Cuenta quitada.",
  undone: "Cambio deshecho.",
  redone: "Cambio rehecho.",
  "invalid-plate-count": "La pulsera debe tener exactamente una placa con logotipo.",
  "different-diameter": "La cuenta debe tener el diámetro actual de la pulsera.",
  "invalid-stone": "Selecciona una cuenta para editar.",
};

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
  const [insertionPosition, setInsertionPosition] = useState<StoneInsertionPosition>("end");
  const [mobilePanel, setMobilePanel] = useState<"catalog" | "settings">("catalog");
  const wristSizeCm = useStore(braceletStore, (state) => state.wristSizeCm);
  const wristReference = findWristSizeReference(wristSizeCm);
  const loadWristReference = useStore(braceletStore, (state) => state.loadWristReference);
  const setWristSize = useStore(braceletStore, (state) => state.setWristSize);
  const selectedStoneIndex = useStore(braceletStore, (state) => state.selectedStoneIndex);
  const selectStone = useStore(braceletStore, (state) => state.selectStone);
  const applyPattern = useStore(braceletStore, (state) => state.applyPattern);
  const patternStatus = useStore(braceletStore, (state) => state.patternStatus);
  const swapStones = useStore(braceletStore, (state) => state.swapStones);
  const swapStatus = useStore(braceletStore, (state) => state.swapStatus);
  const pieces = useStore(braceletStore, (state) => state.pieces);
  const status = useStore(braceletStore, (state) => state.replacementStatus);
  const replacePlate = useStore(braceletStore, (state) => state.replacePlate);
  const replaceStone = useStore(braceletStore, (state) => state.replaceStone);
  const stoneStatus = useStore(braceletStore, (state) => state.stoneReplacementStatus);
  const selectedStone = selectedStoneIndex === null ? undefined : pieces[selectedStoneIndex];
  const stoneDiameterMm = useStore(braceletStore, (state) => state.stoneDiameterMm);
  const setStoneDiameter = useStore(braceletStore, (state) => state.setStoneDiameter);
  const addStone = useStore(braceletStore, (state) => state.addStone);
  const removeSelectedStone = useStore(braceletStore, (state) => state.removeSelectedStone);
  const undoButton = useRef<HTMLButtonElement>(null);
  const canUndo = useStore(braceletStore, (state) => state.stoneHistory.undo.length > 0);
  const canRedo = useStore(braceletStore, (state) => state.stoneHistory.redo.length > 0);
  const undo = useStore(braceletStore, (state) => state.undoStoneEdit);
  const redo = useStore(braceletStore, (state) => state.redoStoneEdit);
  const stoneCountStatus = useStore(braceletStore, (state) => state.stoneCountStatus);
  const materials = demoStoneMaterialsFor(stoneDiameterMm);
  const hasDemoPlate = pieces.some((piece) => piece.kind === "logo-plate" && plates.includes(piece));

  function handleRemoveSelectedStone() {
    // Make Undo available before moving focus away from the disabled Remove button.
    flushSync(removeSelectedStone);
    if (braceletStore.getState().stoneCountStatus === "removed") {
      undoButton.current?.focus();
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>Configurador de pulseras</h1>
        <p>Pulsera de demostración. Talla y viabilidad de fabricación sin verificar.</p>
      </header>
      <div className={styles.workspace} data-mobile-panel={mobilePanel}>
        <div className={styles.viewer}>
          <BraceletViewer
            pieces={pieces}
            plateColors={plateColors}
            stoneColors={demoStoneColors}
            selectedStoneIndex={selectedStoneIndex}
            onSelectStone={selectStone}
          />
        </div>
        <div className={styles.mobilePanels} role="group" aria-label="Paneles de edición">
          <button type="button" aria-pressed={mobilePanel === "catalog"}
            aria-controls="builder-catalog" onClick={() => setMobilePanel("catalog")}>
            Catálogo
          </button>
          <button type="button" aria-pressed={mobilePanel === "settings"}
            aria-controls="builder-settings" onClick={() => setMobilePanel("settings")}>
            Configuración
          </button>
        </div>
        <div id="builder-catalog" className={styles.catalogPanel}>
          <fieldset className={styles.catalog} disabled={selectedStone?.kind !== "stone"}>
            <legend>Catálogo de demostración</legend>
            {selectedStone?.kind !== "stone" && <p>Selecciona una cuenta para cambiar su material.</p>}
            <div className={styles.materials}>
              {materials.map(({ stone, color }) => (
                <button
                  key={stone.name}
                  className={styles.material}
                  type="button"
                  aria-pressed={selectedStone?.kind === "stone" && selectedStone.name === stone.name}
                  aria-label={`Usar ${stone.name.toLowerCase()} · ${stone.diameterMm} mm`}
                  onClick={() => {
                    if (selectedStoneIndex !== null && selectedStone?.name !== stone.name) {
                      replaceStone(selectedStoneIndex, stone);
                    }
                  }}
                >
                  <span
                    className={styles.swatch}
                    style={{ backgroundColor: color }}
                    aria-hidden="true"
                  />
                  <span>{stone.name}</span>
                  <span className={styles.diameter}>{stone.diameterMm} mm</span>
                </button>
              ))}
            </div>
          </fieldset>
          <p role="status">{stoneStatus === null ? "" : stoneMessages[stoneStatus]}</p>
        </div>
        <section id="builder-settings" className={styles.settings} aria-label="Configuración de la pulsera">
          <section className={styles.sizing} aria-labelledby="wrist-size-heading">
            <h2 id="wrist-size-heading">Talla de muñeca</h2>
            <label htmlFor="wrist-size">Circunferencia de muñeca</label>
            <select
              id="wrist-size"
              value={wristSizeCm ?? ""}
              aria-describedby="wrist-fit-status"
              onChange={(event) => setWristSize(Number(event.currentTarget.value))}
            >
              <option value="" disabled>Selecciona una medida</option>
              {wristSizesCm.map((size) => <option key={size} value={size}>{size} cm</option>)}
            </select>
            <p id="wrist-fit-status">Ajuste de fabricación pendiente de verificación.</p>
            <p role="status">
              {wristReference && (
                <>Muestra física: {wristReference.stoneCount} cuentas de {wristReference.stoneDiameterMm} mm y una placa {wristReference.plate}.</>
              )}
              {!wristReference && wristSizeCm !== null && "Sin muestra física registrada para esta talla."}
            </p>
            {wristReference && (
              <button
                type="button"
                onClick={() => loadWristReference(demoStoneMaterialsFor(wristReference.stoneDiameterMm)[0].stone)}
              >
                Cargar muestra
              </button>
            )}
          </section>
          <BraceletSummary pieces={pieces} wristSizeCm={wristSizeCm} />
          <fieldset className={styles.stoneMenu}>
            <legend>Agregar o quitar cuentas</legend>
            <div className={styles.stoneSelection}>
              <span>Cuenta seleccionada</span>
              <strong>
                {selectedStone?.kind === "stone" && selectedStoneIndex !== null
                  ? `Pieza ${selectedStoneIndex + 1} · ${selectedStone.name}`
                  : "Ninguna"}
              </strong>
            </div>

            <div
              className={styles.stonePosition}
              role="group"
              aria-labelledby="stone-insertion-position"
            >
              <span id="stone-insertion-position">Posición de la cuenta nueva</span>
              <div className={styles.positionOptions}>
                {([
                  ["end", "Al final", "Al final"],
                  ["before", "Antes", "Antes de la seleccionada"],
                  ["after", "Después", "Después de la seleccionada"],
                ] as const).map(([value, label, accessibleName]) => (
                  <label key={value} className={styles.positionChoice}>
                    <input
                      type="radio"
                      name="stone-insertion-position"
                      value={value}
                      aria-label={accessibleName}
                      disabled={value !== "end" && selectedStone?.kind !== "stone"}
                      checked={(selectedStone?.kind === "stone" ? insertionPosition : "end") === value}
                      onChange={() => setInsertionPosition(value)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className={styles.stoneAddActions} role="group" aria-label="Material para agregar">
              {materials.map(({ stone, color }) => (
                <button
                  key={stone.name}
                  className={styles.stoneAdd}
                  type="button"
                  aria-label={`Agregar ${stone.name.toLowerCase()} · ${stone.diameterMm} mm`}
                  onClick={() => addStone(stone, selectedStone?.kind === "stone" ? insertionPosition : "end")}
                >
                  <span className={styles.stoneSwatch} style={{ backgroundColor: color }} aria-hidden="true" />
                  <span className={styles.stoneMaterialLabel}>
                    <strong>{stone.name}</strong>
                    <small>{stone.diameterMm} mm</small>
                  </span>
                  <span className={styles.stoneAddIcon} aria-hidden="true">+</span>
                </button>
              ))}
            </div>

            <div className={styles.stoneEditActions}>
              <button
                className={styles.stoneRemove}
                type="button"
                disabled={selectedStone?.kind !== "stone"}
                onClick={handleRemoveSelectedStone}
              >
                <span aria-hidden="true">−</span> Quitar cuenta seleccionada
              </button>
              <div className={styles.stoneHistory} role="group" aria-label="Historial del menú de cuentas">
                <button ref={undoButton} type="button" disabled={!canUndo} onClick={undo}>Deshacer</button>
                <button type="button" disabled={!canRedo} onClick={redo}>Rehacer</button>
              </div>
            </div>
            <p className={styles.stoneStatus} role="status">
              {stoneCountStatus === null ? "" : stoneCountMessages[stoneCountStatus]}
            </p>
          </fieldset>
          <StoneDiameterControl diameter={stoneDiameterMm} onChange={setStoneDiameter} />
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
          <fieldset>
            <legend>Patrones de demostración</legend>
            {materials.map(({ stone }) => (
              <button key={stone.name} type="button" onClick={() => applyPattern([stone])}>
                Uniforme: {stone.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => applyPattern([materials[0].stone, materials[1].stone])}
            >
              Alternado: Verde bosque y Terracota
            </button>
            <p role="status">{patternStatus === null ? "" : patternMessages[patternStatus]}</p>
          </fieldset>
          <fieldset disabled={!hasDemoPlate}>
            <legend>Reemplazar placa con logotipo</legend>
            {!hasDemoPlate && <p>La placa de la muestra se conserva con sus medidas de referencia.</p>}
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
        </section>
      </div>
    </main>
  );
}
