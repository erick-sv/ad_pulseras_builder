import { prefersDarkTheme, saveTheme } from "./builderTheme";
import { plateLabel } from "./plateLabel";
import { materialLabel } from "./materialLabel";
import { createStoneDesign } from "../catalog/previewBracelet";
import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import { getBraceletPrice, goldBraceletPrice, smallGoldBraceletPrice, largePlateSurcharge } from "../domain/braceletPrice";
import type { StoneMaterial } from "../catalog/stoneCatalog";
import { addBracelet, changeBraceletQuantity, readBraceletCart, saveBraceletCart, type CartItem } from "../application/braceletCart";
import type { createBraceletStore } from "../application/braceletStore";
import { logoPlates, plateVariant, type BraceletPiece } from "../domain/replaceLogoPlate";
import { matchesComfortableWristReference } from "../domain/wristSizeReferences";
import { BraceletStudio, BraceletViewer } from "../engine/BraceletViewer";
import { BraceletCart } from "./BraceletCart";
import { BraceletCheckout } from "./BraceletCheckout";
import { BraceletPieceList } from "./BraceletPieceList";
import { BraceletSummary, formatPesos } from "./BraceletSummary";
import styles from "./BraceletDemo.module.scss";

const plates = Object.values(logoPlates);
const brandMark = import.meta.env.BASE_URL + "assets/brand/ad-monogram.svg";

const editorTabs = [
  ["sizing", "Talla y diámetro"],
  ["catalog", "Catálogo"],
  ["summary", "Resumen"],
] as const;

const incompatibleFinishMessage = "El acabado no está disponible para ese material.";

type EditorTab = (typeof editorTabs)[number][0];

const stoneMessages = {
  replaced: "",
  "incompatible-finish": incompatibleFinishMessage,
  "invalid-stone": "Selecciona una pieza.",
  "different-diameter": "El material de demostración debe conservar el diámetro de la pieza.",
};

const patternMessages = {
  applied: "Material aplicado a todas las piedras.",
  "invalid-plate-count": "La pulsera debe tener exactamente una pieza con logotipo.",
  "no-stones": "La pulsera todavía no tiene piedras.",
  "different-diameter": stoneMessages["different-diameter"],
  "incompatible-finish": incompatibleFinishMessage,
};

const messages = {
  replaced: "Pieza reemplazada.",
  "invalid-plate-count": "La pulsera debe tener exactamente una pieza con logotipo.",
  "unknown-plate": "Selecciona una pieza del catálogo.",
  unchanged: "",
};

function countCartUnits(items: readonly CartItem[]) {
  return items.reduce((total, item) => total + item.quantity, 0);
}

export function BraceletDemo({ braceletStore, catalog, catalogLabel, previewPieces, renderSizing }: {
  readonly braceletStore: ReturnType<typeof createBraceletStore>;
  readonly catalog: readonly StoneMaterial[];
  readonly catalogLabel: string;
  readonly previewPieces?: readonly BraceletPiece[];
  readonly renderSizing: (onConfigured: () => void, verifiedFit: boolean) => ReactNode;
}) {
  const captureThumbnail = useRef<(() => string | undefined) | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const cartButton = useRef<HTMLButtonElement>(null);
  const [items, setItems] = useState(readBraceletCart);
  const [darkBackground, setDarkBackground] = useState(prefersDarkTheme);

  function toggleTheme() {
    setDarkBackground(!darkBackground);
    saveTheme(!darkBackground);
  }

  const [screen, setScreen] = useState<"builder" | "cart" | "checkout">("builder");
  const [checkoutSubtotal, setCheckoutSubtotal] = useState(0);
  const [cartMessage, setCartMessage] = useState("");
  const [cartAdditions, setCartAdditions] = useState(0);
  const cartQuantity = countCartUnits(items);
  const cartSubtotal = items.reduce((total, item) => total + item.quantity * getBraceletPrice(item.pieces).subtotal, 0);

  function updateCart(nextItems: readonly CartItem[], message = "") {
    const saved = saveBraceletCart(nextItems);
    if (!saved && nextItems.length === 0) {
      setCartMessage("No se pudo vaciar el carrito guardado. Inténtalo de nuevo.");
      return false;
    }
    if (countCartUnits(nextItems) > cartQuantity) {
      setCartAdditions((count) => count + 1);
    }
    setItems(nextItems);
    setCartMessage(saved ? message : "El carrito se actualizó en esta página, pero el navegador no pudo guardarlo.");
    return saved;
  }

  function returnToBuilder() {
    setScreen("builder");
    requestAnimationFrame(() => {
      const target = addButton.current;
      if (target && !target.disabled && target.getClientRects().length) target.focus();
      else cartButton.current?.focus();
    });
  }
  const renderDialog = useRef<HTMLDialogElement>(null);
  const renderButton = useRef<HTMLButtonElement>(null);
  const catalogTab = useRef<HTMLButtonElement>(null);
  const [plateSelected, setPlateSelected] = useState(false);
  const [pieceSelectionVersion, setPieceSelectionVersion] = useState(0);
  const [applyToAll, setApplyToAll] = useState(false);
  const [showKeyboardPieces, setShowKeyboardPieces] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<EditorTab>("catalog");
  const wristSizeCm = useStore(braceletStore, (state) => state.wristSizeCm);
  const selectedStoneIndex = useStore(braceletStore, (state) => state.selectedStoneIndex);
  const selectStone = useStore(braceletStore, (state) => state.selectStone);
  const pieces = useStore(braceletStore, (state) => state.pieces);
  const status = useStore(braceletStore, (state) => state.replacementStatus);
  const replacePlate = useStore(braceletStore, (state) => state.replacePlate);
  const replaceStone = useStore(braceletStore, (state) => state.replaceStone);
  const applyPattern = useStore(braceletStore, (state) => state.applyPattern);
  const applySequence = useStore(braceletStore, (state) => state.applySequence);
  const patternStatus = useStore(braceletStore, (state) => state.patternStatus);
  const stoneStatus = useStore(braceletStore, (state) => state.stoneReplacementStatus);
  const selectedStone = plateSelected || selectedStoneIndex === null ? undefined : pieces[selectedStoneIndex];
  const stoneDiameterMm = useStore(braceletStore, (state) => state.stoneDiameterMm);
  const materials = catalog.filter(({ stone }) => stone.diameterMm === stoneDiameterMm);
  const plateIndex = pieces.findIndex((piece) => piece.kind === "logo-plate");
  const activePlate = pieces[plateIndex];
  const selectedPieceIndex = applyToAll ? null : plateSelected ? plateIndex : selectedStoneIndex;
  const firstStone = pieces.find((piece) => piece.kind === "stone");
  const uniformStone = applyToAll && firstStone && pieces.every((piece) =>
    piece.kind === "logo-plate" || (piece.name === firstStone.name && piece.finish === firstStone.finish))
    ? firstStone : undefined;
  const currentMaterial = applyToAll ? uniformStone : selectedStone;

  function selectPiece(index: number) {
    const piece = pieces[index];
    if (!piece) return;
    setPieceSelectionVersion((version) => version + 1);
    setApplyToAll(false);
    setPlateSelected(piece.kind === "logo-plate");
    if (piece.kind === "stone") selectStone(index);
    setActiveTab("catalog");
  }

  function generateDesign() {
    const stones = pieces.filter((piece) => piece.kind === "stone");
    const next = createStoneDesign(materials, stones.length, Math.random, stones);
    applySequence(next);
    setApplyToAll(false);
    setPlateSelected(false);
  }
  const preview = wristSizeCm === null ? previewPieces : undefined;
  const previewStone = preview?.find((piece) => piece.kind === "stone");
  const displayedDiameter = previewStone?.diameterMm ?? stoneDiameterMm;
  const displayedMaterials = displayedDiameter === stoneDiameterMm
    ? materials : catalog.filter(({ stone }) => stone.diameterMm === displayedDiameter);
  const stoneColors = Object.fromEntries(displayedMaterials.map(({ stone, color }) => [stone.name, color]));
  const stoneSurfaces = useMemo(() => Object.fromEntries(
    catalog.filter(({ stone }) => stone.diameterMm === displayedDiameter &&
      (!preview || preview.some((piece) => piece.kind === "stone" && piece.name === stone.name)))
      .map(({ stone, textureUrl, roughness, metalness, clearcoat, bumpUrl }) => [stone.name, {
        url: import.meta.env.BASE_URL + textureUrl,
        roughness, metalness, clearcoat,
        bumpUrl: bumpUrl && import.meta.env.BASE_URL + bumpUrl,
      }]),
  ), [catalog, displayedDiameter, preview]);
  const verifiedFit = wristSizeCm !== null &&
    matchesComfortableWristReference(pieces, wristSizeCm, stoneDiameterMm);
  const visibleTab = preview ? "sizing" : activeTab;
  const carousel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const row = carousel.current;
    if (!row || visibleTab !== "catalog") return;

    const revealSelection = () => {
      const button = row.querySelector<HTMLButtonElement>("button:focus-visible") ??
        row.querySelector<HTMLButtonElement>('button[aria-pressed="true"]');
      if (!button) return;
      const bounds = row.getBoundingClientRect();
      const item = button.getBoundingClientRect();
      // Scroll only this row, preserving the viewer position and keyboard focus.
      if (item.left < bounds.left || item.right > bounds.right) {
        const inset = parseFloat(getComputedStyle(row).paddingLeft);
        row.scrollLeft += item.left - bounds.left - row.clientLeft - inset;
      }
    };
    revealSelection();
    const observer = new ResizeObserver(revealSelection);
    observer.observe(row);
    return () => observer.disconnect();
  }, [visibleTab, pieceSelectionVersion, selectedPieceIndex, currentMaterial, activePlate, plateSelected]);

  const configuration = wristSizeCm === null ? undefined : {
    schemaVersion: 1,
    wristSizeCm,
    pieces: pieces.map((piece, index) => piece.kind === "stone"
      ? { position: index + 1, kind: piece.kind, material: piece.name, diameterMm: piece.diameterMm,
        finish: piece.finish ?? "original" }
      : { position: index + 1, kind: piece.kind, name: plateLabel(piece.name), material: plateVariant(piece.name).metal,
        dimensionsMm: piece.dimensionsMm }),
  };
  const configurationUrl = configuration && visibleTab === "summary"
    ? `data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(configuration, null, 2) + "\n")}`
    : undefined;

  return (
    <main className={styles.page} data-theme={darkBackground ? "dark" : "light"}>
      {previewPieces && (
        <div className={styles.brandIntro} aria-hidden="true">
          <div className={styles.introBrand}>
            <img src={brandMark} alt="" width="144" height="69" />
            <span>Make it real</span>
          </div>
        </div>
      )}
      <header className={styles.topBar} data-builder={screen === "builder" ? "" : undefined}>
        <img className={styles.topBarMark} src={brandMark} alt="AD" width="44" height="21" />
        <h1>Make it real</h1>
        {screen === "builder" && (
          <button className={styles.backgroundControl} type="button" role="switch"
            aria-label="Modo oscuro" title="Modo oscuro" aria-checked={darkBackground}
            onClick={toggleTheme}>
            <span className={styles.switchTrack} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                {darkBackground ? (
                  <path d="M16 2.8a9.8 9.8 0 1 0 0 18.4 10.4 10.4 0 0 1 0-18.4Z" />
                ) : (
                  <>
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.2 2.2m11.2 11.2 2.2 2.2m0-15.6-2.2 2.2M6.4 17.6l-2.2 2.2" />
                  </>
                )}
              </svg>
            </span>
          </button>
        )}
        <button className={styles.cartToggle} type="button" ref={cartButton}
          aria-label={`Carrito, ${cartQuantity} ${cartQuantity === 1 ? "artículo" : "artículos"}`}
          aria-current={screen === "cart" ? "page" : undefined} onClick={() => setScreen("cart")}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
            strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 3h3l2.6 12h11.8l2.1-8.5H6" />
            <circle cx="9" cy="20" r="1" /><circle cx="18" cy="20" r="1" />
          </svg>
          <span>Carrito</span>
          <span key={cartAdditions} className={styles.cartBadge}
            data-added={cartAdditions > 0 ? "" : undefined} aria-hidden="true">{cartQuantity}</span>
        </button>
      </header>
      <p className={styles.cartStatus} role="status">{cartMessage}</p>
      <div className={`${styles.workspace} ${visibleTab === "catalog" ? styles.catalogWorkspace : ""}`}
        hidden={screen !== "builder"}>
        <div className={styles.viewer}>
          <BraceletViewer
            darkBackground={darkBackground}
            active={screen === "builder" && !studioOpen}
            captureRef={captureThumbnail}
            pieces={preview ?? pieces}
            stoneSurfaces={stoneSurfaces}
            stoneColors={stoneColors}
            selectedPieceIndex={selectedPieceIndex}
            focusSelectedStone={previewPieces !== undefined}
            pieceSelectionVersion={pieceSelectionVersion}
            preview={preview !== undefined}
            onSelectPiece={preview ? undefined : (index) => {
              setShowKeyboardPieces(false);
              selectPiece(index);
            }}
          />
        </div>
        <section className={styles.editor} aria-label="Edición de la pulsera">
          {visibleTab === "catalog" && (
            <span className={styles.signature} aria-hidden="true">Make it real</span>
          )}
          <div className={styles.tabs} role="tablist" aria-label="Edición de la pulsera">
            {editorTabs.map(([id, label], index) => (
              <button
                key={id}
                ref={id === "catalog" ? catalogTab : undefined}
                type="button"
                role="tab"
                id={`editor-tab-${id}`}
                aria-controls={`editor-panel-${id}`}
                aria-label={label}
                aria-selected={visibleTab === id}
                tabIndex={visibleTab === id ? 0 : -1}
                disabled={Boolean(preview) && id !== "sizing"}
                onClick={() => setActiveTab(id)}
                onKeyDown={(event) => {
                  if (preview) return;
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
                {id === "sizing" && wristSizeCm !== null ? (
                  <>
                    <span className={styles.fullTabLabel}>{label}</span>
                    <span className={styles.compactTabLabel}>{wristSizeCm} cm · {stoneDiameterMm} mm</span>
                  </>
                ) : label}
              </button>
            ))}
          </div>
          <div
            role="tabpanel"
            id="editor-panel-catalog"
            aria-labelledby="editor-tab-catalog"
            hidden={visibleTab !== "catalog"}
            tabIndex={selectedPieceIndex === null ? 0 : undefined}
          >
            {plateSelected && <>
              <fieldset aria-label="Reemplazar pieza con logotipo">
                <div ref={carousel} className={`${styles.materials} ${styles.plateOptions}`}>
                  {plates.map((plate) => {
                    const { small, metal } = plateVariant(plate.name);
                    const gold = metal !== "Plata .925";
                    return (
                      <button key={plate.name} type="button" aria-label={`Usar ${plateLabel(plate.name).toLowerCase()}`}
                        aria-pressed={activePlate === plate}
                        onClick={() => replacePlate(plate)}>
                        <span className={small ? styles.smallPlatePreview : styles.largePlatePreview} data-gold={gold || undefined} data-white={metal === "Oro 14k Blanco" || undefined} aria-hidden="true">
                          <img src={small ? import.meta.env.BASE_URL + "assets/brand/small-plate-mark.svg" : brandMark} alt="" />
                        </span>
                        <span>{plateLabel(plate.name)}</span>
                        {gold && <small>{formatPesos(small ? smallGoldBraceletPrice : goldBraceletPrice)} MXN en total</small>}
                        {!gold && !small && <small>+{formatPesos(largePlateSurcharge)} MXN</small>}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <p role="status">{status === null ? "" : messages[status]}</p>
            </>}
            {!plateSelected && <>
              <fieldset className={styles.catalog} disabled={!applyToAll && selectedStone?.kind !== "stone"}>
                <legend className={styles.visuallyHidden}>{catalogLabel}</legend>
                <div ref={carousel} className={styles.materials}>
                  {materials.map(({ stone, color, textureUrl }) => (
                    <button
                      key={stone.name}
                      className={styles.material}
                      type="button"
                      aria-pressed={currentMaterial?.kind === "stone" && currentMaterial.name === stone.name && currentMaterial.finish === stone.finish}
                      aria-label={`Usar ${materialLabel(stone.name).toLowerCase()}${stone.finish === "matte" ? " mate" : ""} · ${stone.diameterMm} mm`}
                      onClick={() => {
                        if (applyToAll) {
                          applyPattern([stone]);
                        } else if (selectedStoneIndex !== null && selectedStone?.name !== stone.name) {
                          replaceStone(selectedStoneIndex, stone);
                        }
                      }}
                    >
                      <span
                        className={styles.swatch}
                        style={{ backgroundColor: color, backgroundImage: `url("${import.meta.env.BASE_URL + textureUrl}")` }}
                        aria-hidden="true"
                      />
                      <span className={styles.materialName}>{materialLabel(stone.name)}{stone.finish === "matte" ? " mate" : ""}</span>
                      <span className={styles.diameter}>{stone.diameterMm} mm</span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <p role="status">{applyToAll
                ? (patternStatus === null ? "" : patternMessages[patternStatus])
                : (stoneStatus === null ? "" : stoneMessages[stoneStatus])}</p>
            </>}
            <div className={styles.materialActions} hidden>
              <button type="button" className={styles.bulkMaterialToggle} aria-pressed={applyToAll}
                disabled={!firstStone} onClick={() => {
                  setApplyToAll(!applyToAll);
                  setPlateSelected(false);
                }}>
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m2 7 10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5" /></svg>
                Aplicar a todas las piedras
              </button>
            </div>
            <div className={styles.materialActions} hidden={plateSelected}>
              <button type="button" className={styles.bulkMaterialToggle} aria-label="Generar diseño aleatorio"
                disabled={materials.length < 2 || !firstStone || plateIndex < 0} onClick={generateDesign}>
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 6h3c6 0 8 12 14 12h3m-4-4 4 4-4 4M2 18h3q3 0 5-4m4-5q2-3 5-3h3m-4-4 4 4-4 4" /></svg>
                <span className={styles.fullTabLabel}>Generar diseño aleatorio</span>
                <span className={styles.compactTabLabel}>Aleatorio</span>
              </button>
            </div>
            <section className={styles.keyboardPieces} aria-label="Piezas de la pulsera"
              data-revealed={showKeyboardPieces ? "" : undefined} onFocus={() => setShowKeyboardPieces(true)}>
              <BraceletPieceList
                pieces={pieces}
                stoneColors={stoneColors}
                selectedPieceIndex={selectedPieceIndex}
                onSelectPiece={selectPiece}
              />
            </section>
          </div>
          <div role="tabpanel" id="editor-panel-sizing"
            aria-labelledby="editor-tab-sizing" hidden={visibleTab !== "sizing"}>
            {renderSizing(() => {
              setApplyToAll(false);
              setShowKeyboardPieces(false);
              setPlateSelected(false);
              setActiveTab("catalog");
              requestAnimationFrame(() => catalogTab.current?.focus());
            }, verifiedFit)}
          </div>
          <div role="tabpanel" id="editor-panel-summary" aria-labelledby="editor-tab-summary" hidden={visibleTab !== "summary"} tabIndex={0}>
            <BraceletSummary pieces={pieces} wristSizeCm={wristSizeCm} />
            <div className={styles.summaryActions}>
              <button className={styles.renderButton} ref={addButton} type="button"
                disabled={wristSizeCm === null || pieces.length === 0} onClick={() => {
                  if (wristSizeCm === null) return;
                  updateCart(addBracelet(items, wristSizeCm, pieces, () => captureThumbnail.current?.()), "Pulsera agregada al carrito.");
                }}>
                Agregar al carrito
              </button>
              <button className={styles.renderButton} ref={renderButton} type="button" aria-haspopup="dialog" onClick={() => {
                renderDialog.current?.showModal();
                setStudioOpen(true);
              }}>Ver render</button>
              {configurationUrl && (
                <a className={styles.downloadConfiguration} href={configurationUrl} download="pulsera-ad.json">
                  Descargar JSON
                </a>
              )}
            </div>
            <dialog className={styles.renderDialog} ref={renderDialog} aria-labelledby="studio-heading" onClose={() => {
              setStudioOpen(false);
              renderButton.current?.focus();
            }}>
              <header className={styles.renderHeader}>
                <h2 id="studio-heading">Render de estudio</h2>
                <button type="button" onClick={() => renderDialog.current?.close()}>Cerrar</button>
              </header>
              {studioOpen && (
                <BraceletStudio pieces={pieces}
                  stoneColors={stoneColors} stoneSurfaces={stoneSurfaces} />
              )}
            </dialog>
          </div>
        </section>
      </div>
      {screen === "cart" && (
        <BraceletCart items={items} subtotal={cartSubtotal} onBack={returnToBuilder}
          onCheckout={() => {
            if (items.length === 0) return;
            setCheckoutSubtotal(cartSubtotal);
            setCartMessage("");
            setScreen("checkout");
          }}
          onChangeQuantity={(id, change) => updateCart(changeBraceletQuantity(items, id, change))}
          onRemove={(id) => updateCart(items.filter((item) => item.id !== id), "Pulsera eliminada del carrito.")} />
      )}
      {screen === "checkout" && (
        <BraceletCheckout subtotal={checkoutSubtotal} onBack={() => setScreen("cart")}
          onReturnToBuilder={returnToBuilder} onComplete={() => updateCart([])} />
      )}
    </main>
  );
}
