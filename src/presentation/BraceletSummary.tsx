import { plateLabel } from "./plateLabel";
import { materialLabel } from "./materialLabel";
import { summarizeBracelet } from "../domain/braceletSummary";
import { braceletBasePrice, getBraceletPrice } from "../domain/braceletPrice";
import { logoPlates, type BraceletPiece } from "../domain/replaceLogoPlate";
import type { WristSizeCm } from "../domain/wristSize";
import styles from "./BraceletDemo.module.scss";

export const formatPesos = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
}).format;

export function BraceletSummary({ pieces, wristSizeCm }: {
  readonly pieces: readonly BraceletPiece[];
  readonly wristSizeCm: WristSizeCm | null;
}) {
  const composition = summarizeBracelet(pieces);
  const { surcharge, subtotal } = getBraceletPrice(pieces);

  return (
    <section aria-labelledby="bracelet-summary">
      <h2 id="bracelet-summary">Resumen de la pulsera</h2>
      <div className={styles.summaryColumns}>
        <section className={styles.summaryCard} aria-labelledby="bracelet-specifications">
          <h3 id="bracelet-specifications">Especificaciones</h3>
          <dl className={styles.summaryDetails}>
            <dt>Talla elegida</dt>
            <dd>{wristSizeCm === null ? "Sin seleccionar" : `${wristSizeCm} cm`}</dd>
            <dt>Cantidad de piezas</dt>
            <dd>{composition.stoneCount}</dd>
            <dt>Materiales y diámetros</dt>
            <dd>
              {composition.materials.length === 0 ? "Sin piezas." : (
                <ul>
                  {composition.materials.map(({ name, diameterMm, finish, count }) => (
                    <li key={JSON.stringify([name, diameterMm, finish])}>
                      {materialLabel(name)} · {diameterMm} mm{finish === "matte" ? " · Mate" : ""} · {count}
                    </li>
                  ))}
                </ul>
              )}
            </dd>
            <dt>Placa</dt>
            <dd>{composition.plates.map(({ name, dimensionsMm }) => `${plateLabel(name)} · ${dimensionsMm.join(" × ")} mm`).join(", ") || "Sin placa"}</dd>
          </dl>
        </section>

        <section className={`${styles.summaryCard} ${styles.summaryPrice}`} aria-labelledby="bracelet-price">
          <h3 id="bracelet-price">Desglose del precio</h3>
          <dl className={styles.summaryPrices}>
            <div className={styles.summaryPriceRow}>
              <dt>Pulsera</dt>
              <dd>{formatPesos(braceletBasePrice)} MXN</dd>
            </div>
            {surcharge > 0 && (
              <div className={styles.summaryPriceRow}>
                <dt>{composition.plates.some(({ name }) => name === logoPlates.oro.name || name === logoPlates.oroChica.name) ? "Cargo por Oro 14" : "Cargo por placa grande"}</dt>
                <dd>+{formatPesos(surcharge)} MXN</dd>
              </div>
            )}
            <div className={styles.summarySubtotal}>
              <dt>Subtotal</dt>
              <dd>{formatPesos(subtotal)} MXN</dd>
            </div>
          </dl>
        </section>
      </div>
    </section>
  );
}
