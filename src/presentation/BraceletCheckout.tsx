import { useEffect, useRef, useState } from "react";
import { formatPesos } from "./BraceletSummary";
import styles from "./BraceletDemo.module.scss";

export function BraceletCheckout({ subtotal, onBack }: {
  readonly subtotal: number;
  readonly onBack: () => void;
}) {
  const [code, setCode] = useState<string>();
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, [code]);

  return (
    <section className={styles.checkout} aria-labelledby="checkout-heading">
      <h2 id="checkout-heading" ref={heading} tabIndex={-1}>
        {code ? "Gracias por su compra" : "Compra de demostración"}
      </h2>
      {code ? (
        <>
          <p>Completó la simulación de compra de su pulsera. No se realizó ningún cargo.</p>
          <dl className={styles.checkoutCode}>
            <dt>Código de compra de prueba</dt>
            <dd><code>{code}</code></dd>
          </dl>
          <button className={styles.renderButton} type="button" onClick={onBack}>Volver al builder</button>
        </>
      ) : (
        <>
          <p>Formulario de ejemplo. Los datos son ficticios y esta prueba no genera ningún cargo.</p>
          <form onSubmit={(event) => {
            event.preventDefault();
            const reference = crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8, "0");
            setCode(`AD-DEMO-${reference.toUpperCase()}`);
          }}>
            <fieldset className={styles.mockPayment} disabled>
              <legend>Datos de tarjeta de ejemplo</legend>
              <label>Nombre en la tarjeta<input type="text" value="Cliente de ejemplo" readOnly /></label>
              <label>Número de tarjeta<input type="text" value="•••• •••• •••• 0000" readOnly /></label>
              <label>Vencimiento<input type="text" value="MM/AA" readOnly /></label>
              <label>Código de seguridad<input type="text" value="•••" readOnly /></label>
            </fieldset>
            <dl className={styles.checkoutSubtotal}>
              <dt>Subtotal de demostración</dt>
              <dd>{formatPesos(subtotal)} MXN</dd>
            </dl>
            <div className={styles.summaryActions}>
              <button className={styles.renderButton} type="submit">Confirmar compra de prueba</button>
              <button className={styles.checkoutBack} type="button" onClick={onBack}>Volver al resumen</button>
            </div>
          </form>
        </>
      )}
    </section>
  );
}
