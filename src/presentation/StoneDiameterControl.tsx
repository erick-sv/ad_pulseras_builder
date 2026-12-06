import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Stone } from "../domain/replaceLogoPlate";

import styles from "./StoneDiameterControl.module.scss";

type Diameter = Stone["diameterMm"];
const diameters = [8, 10] as const;

export function StoneDiameterControl({ diameter, onChange }: {
  readonly diameter: Diameter;
  readonly onChange: (diameter: Diameter) => void;
}) {
  const [pending, setPending] = useState(diameter);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <section className={styles.control} aria-labelledby="stone-diameter-heading">
      <h2 id="stone-diameter-heading">Diámetro de las cuentas</h2>
      <p>Diámetro actual: {diameter} mm</p>
      <button ref={trigger} type="button" onClick={() => {
        flushSync(() => setPending(diameter));
        dialog.current?.showModal();
        dialog.current?.querySelector<HTMLInputElement>("input:checked")?.focus();
      }}>
        Cambiar diámetro
      </button>
      <dialog ref={dialog} aria-labelledby="diameter-dialog-title" onClose={() => trigger.current?.focus()}>
        <form method="dialog" onSubmit={(event) => {
          event.preventDefault();
          onChange(pending);
          dialog.current?.close();
        }}>
          <h3 id="diameter-dialog-title">Cambiar diámetro de las cuentas</h3>
          <p>Al cambiar el diámetro de todas las cuentas, se reinicia Deshacer y Rehacer.</p>
          <fieldset>
            <legend>Nuevo diámetro</legend>
            {diameters.map((value) => (
              <label key={value}>
                <input
                  type="radio"
                  name="stone-diameter"
                  checked={pending === value}
                  onChange={() => setPending(value)}
                />
                {value} mm
              </label>
            ))}
          </fieldset>
          <button type="button" onClick={() => dialog.current?.close()}>Cancelar</button>
          <button type="submit">Confirmar diámetro</button>
        </form>
      </dialog>
    </section>
  );
}
