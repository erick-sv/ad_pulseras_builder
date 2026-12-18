import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useStore } from "zustand";
import { demoStoneByName, demoStoneColors, demoStoneMaterialsFor, demoStoneSurfaces, demoStoneSwatch } from "../catalog/demoStoneCatalog";
import { createBraceletStore } from "../application/braceletStore";
import type { StoneInsertionPosition } from "../domain/editStoneCount";
import { logoPlates } from "../domain/replaceLogoPlate";
import { supportsMatteFinish } from "../domain/stoneFinish";
import { wristSizesCm } from "../domain/wristSize";
import { findWristSizeReference } from "../domain/wristSizeReferences";
import { BraceletStudio, BraceletViewer } from "../engine/BraceletViewer";
import { BraceletPieceList } from "./BraceletPieceList";
import { StoneDiameterControl } from "./StoneDiameterControl";
import { BraceletSummary } from "./BraceletSummary";
import styles from "./BraceletDemo.module.scss";

const plates = Object.values(logoPlates);
const plateColors = { [logoPlates.chica.name]: "#C6A66B", [logoPlates.grande.name]: "#C6A66B" };

const editorTabs = [
  ["stones", "Cuentas"],
  ["catalog", "Catálogo"],
  ["sizing", "Talla y diámetro"],
  ["plate", "Placa"],
  ["patterns", "Patrones"],
  ["summary", "Resumen"],
] as const;

const incompatibleFinishMessage = "El acabado no está disponible para ese material.";

type EditorTab = (typeof editorTabs)[number][0];

const defaultStone = demoStoneByName("Jade", 8);
const braceletStore = createBraceletStore([defaultStone, logoPlates.chica, defaultStone]);

const patternMessages = {
  "incompatible-finish": incompatibleFinishMessage,
  applied: "Patrón aplicado.",
  "invalid-plate-count": "El patrón requiere exactamente una placa con logotipo.",
  "no-stones": "Agrega cuentas antes de aplicar un patrón.",
  "different-diameter": "El patrón debe conservar el diámetro de cada cuenta.",
};

const stoneCountMessages = {
  "incompatible-finish": incompatibleFinishMessage,
  added: "Cuenta agregada.",
  removed: "Cuenta quitada.",
  undone: "Cambio deshecho.",
  redone: "Cambio rehecho.",
  "invalid-plate-count": "La pulsera debe tener exactamente una placa con logotipo.",
  "different-diameter": "La cuenta debe tener el diámetro actual de la pulsera.",
  "invalid-stone": "Selecciona una cuenta para editar.",
};

const stoneMessages = {
  replaced: "Cuenta actualizada.",
  "incompatible-finish": incompatibleFinishMessage,
  "invalid-stone": "Selecciona una cuenta de la pulsera.",
  "different-diameter": "El material de demostración debe conservar el diámetro de la cuenta.",
};

const messages = {
  replaced: "Placa reemplazada.",
  "invalid-plate-count": "La pulsera debe tener exactamente una placa con logotipo.",
  "unknown-plate": "Selecciona una placa del catálogo.",
  unchanged: "",
};

export function BraceletDemo() {
  const [insertionPosition, setInsertionPosition] = useState<StoneInsertionPosition>("end");
  const renderDialog = useRef<HTMLDialogElement>(null);
  const renderButton = useRef<HTMLButtonElement>(null);
  const [studioOpen, setStudioOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<EditorTab>("stones");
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
  const activePlate = pieces.find((piece) => piece.kind === "logo-plate");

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
      <div className={styles.workspace}>
        <div className={styles.viewer}>
          <BraceletViewer
            pieces={pieces}
            plateColors={plateColors}
            stoneSurfaces={demoStoneSurfaces}
            stoneColors={demoStoneColors}
            selectedStoneIndex={selectedStoneIndex}
            onSelectStone={selectStone}
          />
        </div>
        <section className={styles.editor} aria-label="Edición de la pulsera">
          <div className={styles.tabs} role="tablist" aria-label="Edición de la pulsera">
            {editorTabs.map(([id, label], index) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`editor-tab-${id}`}
                aria-controls={`editor-panel-${id}`}
                aria-selected={activeTab === id}
                tabIndex={activeTab === id ? 0 : -1}
                onClick={() => setActiveTab(id)}
                onKeyDown={(event) => {
                  const last = editorTabs.length - 1;
                  const positions: Record<string, number> = {
                    ArrowLeft: index === 0 ? last : index - 1,
                    ArrowRight: index === last ? 0 : index + 1,
                    Home: 0,
                    End: last,
                  };
                  const next = Object.hasOwn(positions, event.key) ? positions[event.key] : undefined;
                  if (next === undefined) return;

                  event.preventDefault();
                  setActiveTab(editorTabs[next][0]);
                  event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div role="tabpanel" id="editor-panel-stones" aria-labelledby="editor-tab-stones" hidden={activeTab !== "stones"}>
            <fieldset className={styles.stoneMenu}>
              <legend>Agregar o quitar cuentas</legend>
              <div className={styles.stoneMenuHeader}>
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
                    <span className={styles.stoneSwatch} style={demoStoneSwatch(stone.name, color)} aria-hidden="true" />
                    <span className={styles.stoneMaterialLabel}>
                      <strong>{stone.name}</strong>
                      <small>{stone.diameterMm} mm</small>
                    </span>
                  </button>
                ))}
              </div>

              <div className={styles.stoneEditActions}>
                <button
                  type="button"
                  disabled={selectedStone?.kind !== "stone"}
                  aria-label="Quitar cuenta seleccionada"
                  onClick={handleRemoveSelectedStone}
                >
                  <span aria-hidden="true">−</span> Quitar cuenta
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
            <section aria-labelledby="bracelet-pieces">
              <h2 id="bracelet-pieces">Piezas de la pulsera</h2>
              <p>Arrastra una cuenta sobre otra o usa las flechas con el botón Mover enfocado.</p>
              <BraceletPieceList
                pieces={pieces}
                stoneColors={demoStoneColors}
                selectedStoneIndex={selectedStoneIndex}
                onSelectStone={selectStone}
                onSwapStones={swapStones}
              />
              {selectedStoneIndex !== null && selectedStone?.kind === "stone" &&
                supportsMatteFinish(selectedStone.name) && (
                  <label className={styles.stoneFinish}>
                    Acabado de la cuenta
                    <select
                      value={selectedStone.finish ?? "standard"}
                      onChange={(event) => replaceStone(selectedStoneIndex, {
                        ...selectedStone,
                        finish: event.currentTarget.value === "matte" ? "matte" : undefined,
                      })}
                    >
                      <option value="standard">Actual</option>
                      <option value="matte">Mate</option>
                    </select>
                  </label>
                )}
              <p role="status">
                {swapStatus === "swapped" && "Cuentas intercambiadas."}
                {swapStatus === "different-diameter" && "Solo se pueden intercambiar cuentas del mismo diámetro."}
              </p>
            </section>
          </div>
          <div
            role="tabpanel"
            id="editor-panel-catalog"
            aria-labelledby="editor-tab-catalog"
            hidden={activeTab !== "catalog"}
            tabIndex={selectedStone?.kind === "stone" ? undefined : 0}
          >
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
                      style={demoStoneSwatch(stone.name, color)}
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
          <div role="tabpanel" id="editor-panel-sizing" aria-labelledby="editor-tab-sizing" hidden={activeTab !== "sizing"}>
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
                  onClick={() => loadWristReference(demoStoneByName("Jade", wristReference.stoneDiameterMm))}
                >
                  Cargar muestra
                </button>
              )}
            </section>
            <StoneDiameterControl diameter={stoneDiameterMm} onChange={setStoneDiameter} />
          </div>
          <div role="tabpanel" id="editor-panel-plate" aria-labelledby="editor-tab-plate" hidden={activeTab !== "plate"}>
            <fieldset>
              <legend>Reemplazar placa con logotipo</legend>
              {plates.map((plate) => (
                <button
                  key={plate.name}
                  type="button"
                  aria-pressed={activePlate === plate}
                  onClick={() => replacePlate(plate)}
                >
                  Usar {plate.name.toLowerCase()}
                </button>
              ))}
            </fieldset>
            <p role="status">{status === null ? "" : messages[status]}</p>
          </div>
          <div role="tabpanel" id="editor-panel-patterns" aria-labelledby="editor-tab-patterns" hidden={activeTab !== "patterns"}>
            <fieldset>
              <legend>Patrones de demostración</legend>
              {materials.map(({ stone }) => (
                <button key={stone.name} type="button" onClick={() => applyPattern([stone])}>
                  Uniforme: {stone.name}
                </button>
              ))}
              <button
                type="button"
                onClick={() => applyPattern([demoStoneByName("Jade", stoneDiameterMm), demoStoneByName("Jaspe rojo", stoneDiameterMm)])}
              >
                Alternado: Jade y Jaspe rojo
              </button>
              <p role="status">{patternStatus === null ? "" : patternMessages[patternStatus]}</p>
            </fieldset>
          </div>
          <div role="tabpanel" id="editor-panel-summary" aria-labelledby="editor-tab-summary" hidden={activeTab !== "summary"} tabIndex={0}>
            <BraceletSummary pieces={pieces} wristSizeCm={wristSizeCm} />
            <button className={styles.renderButton} ref={renderButton} type="button" aria-haspopup="dialog" onClick={() => {
              renderDialog.current?.showModal();
              setStudioOpen(true);
            }}>Ver render</button>
            <dialog className={styles.renderDialog} ref={renderDialog} aria-labelledby="studio-heading" onClose={() => {
              setStudioOpen(false);
              renderButton.current?.focus();
            }}>
              <header className={styles.renderHeader}>
                <h2 id="studio-heading">Render de estudio</h2>
                <button type="button" onClick={() => renderDialog.current?.close()}>Cerrar</button>
              </header>
              {studioOpen && (
                <BraceletStudio pieces={pieces} plateColors={plateColors}
                  stoneColors={demoStoneColors} stoneSurfaces={demoStoneSurfaces} />
              )}
            </dialog>
          </div>
        </section>
      </div>
    </main>
  );
}
