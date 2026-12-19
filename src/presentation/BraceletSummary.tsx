import { summarizeBracelet } from "../domain/braceletSummary";
import { braceletBasePrice, largePlateSurcharge } from "../domain/braceletPrice";
import { logoPlates, type BraceletPiece } from "../domain/replaceLogoPlate";
import type { WristSizeCm } from "../domain/wristSize";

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
  const surcharge = composition.plates.some((plate) => plate.name === logoPlates.grande.name)
    ? largePlateSurcharge : 0;

  return (
    <section aria-labelledby="bracelet-summary">
      <h2 id="bracelet-summary">Resumen de la pulsera</h2>
      <dl>
        <dt>Talla elegida</dt>
        <dd>{wristSizeCm === null ? "Sin seleccionar" : `${wristSizeCm} cm`}</dd>
        <dt>Cantidad de piezas de piedra</dt>
        <dd>{composition.stoneCount}</dd>
        <dt>Materiales y diámetros</dt>
        <dd>
          {composition.materials.length === 0 ? "Sin piezas de piedra." : (
            <ul>
              {composition.materials.map(({ name, diameterMm, finish, count }) => (
                <li key={JSON.stringify([name, diameterMm, finish])}>
                  {name} · {diameterMm} mm{finish === "matte" ? " · Mate" : ""} · {count}
                </li>
              ))}
            </ul>
          )}
        </dd>
        <dt>Placa</dt>
        <dd>{composition.plates.map(({ name, dimensionsMm }) => `${name} · ${dimensionsMm.join(" × ")} mm`).join(", ") || "Sin placa"}</dd>
      </dl>
      <dl aria-label="Desglose del precio">
        <dt>Pulsera</dt>
        <dd>{formatPesos(braceletBasePrice)} MXN</dd>
        {surcharge > 0 && <>
          <dt>Cargo por placa grande</dt>
          <dd>+{formatPesos(surcharge)} MXN</dd>
        </>}
        <dt><strong>Total</strong></dt>
        <dd><strong>{formatPesos(braceletBasePrice + surcharge)} MXN</strong></dd>
      </dl>
    </section>
  );
}
