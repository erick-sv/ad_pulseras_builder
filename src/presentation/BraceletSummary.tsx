import { summarizeBracelet } from "../domain/braceletSummary";
import type { BraceletPiece } from "../domain/replaceLogoPlate";
import type { WristSizeCm } from "../domain/wristSize";
import { compareWristReference, findWristSizeReference } from "../domain/wristSizeReferences";

const differenceLabels = {
  "stone-count": "Cantidad de cuentas",
  "stone-diameter": "Diámetro de las cuentas",
  plate: "Placa",
};

export function BraceletSummary({ pieces, wristSizeCm }: {
  readonly pieces: readonly BraceletPiece[];
  readonly wristSizeCm: WristSizeCm | null;
}) {
  const composition = summarizeBracelet(pieces);
  const reference = findWristSizeReference(wristSizeCm);
  const differences = reference ? compareWristReference(composition, reference) : [];

  return (
    <section aria-labelledby="bracelet-summary">
      <h2 id="bracelet-summary">Resumen de la pulsera</h2>
      <dl>
        <dt>Talla elegida</dt>
        <dd>{wristSizeCm === null ? "Sin seleccionar" : `${wristSizeCm} cm`}</dd>
        <dt>Cantidad de cuentas</dt>
        <dd>{composition.stoneCount}</dd>
        <dt>Materiales y diámetros</dt>
        <dd>
          {composition.materials.length === 0 ? "Sin cuentas para comparar el diámetro." : (
            <ul>
              {composition.materials.map(({ name, diameterMm, count }) => (
                <li key={`${diameterMm}:${name}`}>{name} · {diameterMm} mm · {count}</li>
              ))}
            </ul>
          )}
        </dd>
        <dt>Placa</dt>
        <dd>{composition.plates.map(({ name, dimensionsMm }) => `${name} · ${dimensionsMm.join(" × ")} mm`).join(", ") || "Sin placa"}</dd>
      </dl>
      {reference && differences.length === 0 && (
        <p role="status">Coincide con la muestra en cantidad, diámetro y placa.</p>
      )}
      {reference && differences.length > 0 && (
        <>
          <p role="status">La composición difiere de la muestra de {reference.wristCm} cm.</p>
          <ul aria-label="Diferencias con la muestra">
            {differences.map((difference) => <li key={difference}>{differenceLabels[difference]}</li>)}
          </ul>
        </>
      )}
      <p>Ajuste de fabricación pendiente de verificación.</p>
    </section>
  );
}
