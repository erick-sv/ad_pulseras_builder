import { summarizeBracelet, validateBraceletComposition } from "../domain/braceletSummary";
import type { BraceletPiece } from "../domain/replaceLogoPlate";
import type { WristSizeCm } from "../domain/wristSize";
import { compareWristReference, findWristSizeReference } from "../domain/wristSizeReferences";

const referenceFields = [
  ["stone-count", "Cantidad de cuentas"],
  ["stone-diameter", "Diámetro de las cuentas"],
  ["plate", "Placa"],
] as const;

const diameterMessages = {
  "no-stones": "Sin cuentas para comparar el diámetro.",
  unsupported: "Hay cuentas con un diámetro distinto de 8 o 10 mm.",
  mixed: "La compatibilidad de diámetros mezclados no está aprobada en la demostración.",
  uniform: "Todas las cuentas usan un único diámetro permitido.",
};

export function BraceletSummary({ pieces, wristSizeCm }: {
  readonly pieces: readonly BraceletPiece[];
  readonly wristSizeCm: WristSizeCm | null;
}) {
  const composition = summarizeBracelet(pieces);
  const validation = validateBraceletComposition(composition);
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
          {composition.materials.length === 0 ? "Sin cuentas." : (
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
      <section aria-labelledby="composition-validation">
        <h3 id="composition-validation">Comprobaciones de composición</h3>
        <ul>
          <li>{validation.hasOnePlate ? "Hay exactamente una placa." : "Se requiere exactamente una placa."}</li>
          <li>{diameterMessages[validation.diameterStatus]}</li>
        </ul>
      </section>
      <section aria-labelledby="reference-comparison">
        <h3 id="reference-comparison">Muestra de referencia</h3>
        <p role="status">
          {wristSizeCm === null ? "Elige una talla para consultar su muestra." :
            !reference ? `No hay una muestra registrada para ${wristSizeCm} cm.` :
            differences.length === 0 ? "Coincide con la muestra en cantidad, diámetro y placa." :
            `La composición difiere de la muestra de ${reference.wristCm} cm.`}
        </p>
        {reference && (
          <ul aria-label="Comparación con la muestra">
            {referenceFields.map(([field, label]) => {
              const outcome = field === "stone-diameter" && validation.diameterStatus === "no-stones"
                ? "Sin cuentas para comparar"
                : differences.includes(field) ? "Difiere" : "Coincide";
              return <li key={field}>{label}: {outcome}</li>;
            })}
          </ul>
        )}
      </section>
      <p>
        {reference?.observedComfort === "comfortable" && differences.length === 0
          ? "Coincide en medidas con una muestra que resultó cómoda al probarla"
          : "Ajuste de fabricación pendiente de verificación."}
      </p>
    </section>
  );
}
