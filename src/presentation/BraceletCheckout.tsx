import { useEffect, useRef, useState } from "react";
import { formatPesos } from "./BraceletSummary";
import styles from "./BraceletDemo.module.scss";

export function BraceletCheckout({ subtotal, onBack, onReturnToBuilder, onComplete }: {
  readonly subtotal: number;
  readonly onBack: () => void;
  readonly onReturnToBuilder: () => void;
  readonly onComplete: () => void;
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
          <p>Gracias por elegir AD y personalizar sus pulseras con nosotros.</p>
          <dl className={styles.checkoutCode}>
            <dt>Código de compra de prueba</dt>
            <dd><code>{code}</code></dd>
            <dt>Fecha de compra simulada</dt>
            <dd><time dateTime="2027-01-15">15 de enero de 2027</time></dd>
          </dl>
          <dl className={styles.checkoutSubtotal}>
            <dt>Subtotal de demostración</dt>
            <dd>{formatPesos(subtotal)} MXN</dd>
          </dl>
          <section className={styles.checkoutWarranty} aria-labelledby="checkout-warranty">
            <h3 id="checkout-warranty">Garantía de por vida</h3>
            <p>La garantía de por vida forma parte de la información de AD. Las condiciones y el canal de atención se confirmarán al habilitar la compra real.</p>
          </section>
          <p>La simulación terminó. No se realizó ningún cargo ni se generó un pedido o envío real.</p>
          <footer className={styles.checkoutBusiness}>
            <strong>AD Jewelry Store</strong>
            <span>Joyería artesanal · Desde 2017</span>
          </footer>
          <button className={styles.renderButton} type="button" onClick={onReturnToBuilder}>Volver al builder</button>
        </>
      ) : (
        <>
          <p>Formulario de ejemplo. Los datos son ficticios y esta prueba no genera ningún cargo.</p>
          <form onSubmit={(event) => {
            event.preventDefault();
            if (code) return;
            const reference = crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8, "0");
            setCode(`AD-DEMO-${reference.toUpperCase()}`);
            onComplete();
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
              <button className={styles.checkoutBack} type="button" onClick={onBack}>Volver al carrito</button>
            </div>
          </form>
        </>
      )}
    </section>
  );
}
