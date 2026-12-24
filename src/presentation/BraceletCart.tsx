import { plateLabel } from "./plateLabel";
import { materialLabel } from "./materialLabel";
import { useEffect, useRef } from "react";
import type { CartItem } from "../application/braceletCart";
import { getBraceletPrice } from "../domain/braceletPrice";
import { summarizeBracelet } from "../domain/braceletSummary";
import { formatPesos } from "./BraceletSummary";
import styles from "./BraceletDemo.module.scss";

export function BraceletCart({ items, subtotal, onBack, onCheckout, onChangeQuantity, onRemove }: {
  readonly items: readonly CartItem[];
  readonly subtotal: number;
  readonly onBack: () => void;
  readonly onCheckout: () => void;
  readonly onChangeQuantity: (id: string, change: -1 | 1) => void;
  readonly onRemove: (id: string) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => { heading.current?.focus(); }, []);

  return (
    <section className={styles.cartPage} aria-labelledby="cart-heading">
      <h2 id="cart-heading" ref={heading} tabIndex={-1}>Carrito</h2>
      {items.length === 0 ? <p>El carrito está vacío.</p> : (
        <ol className={styles.cartItems}>
          {items.map((item, index) => {
            const composition = summarizeBracelet(item.pieces);
            const unitPrice = getBraceletPrice(item.pieces).subtotal;
            const title = `Pulsera ${index + 1}`;
            return (
              <li className={styles.summaryCard} key={item.id}>
                <div className={styles.cartProduct}>
                  {item.thumbnail ? (
                    <img className={styles.cartThumbnail} src={item.thumbnail} width="112" height="112"
                      alt={`Vista previa de ${title}`} />
                  ) : <span className={styles.cartThumbnail}>Vista previa no disponible</span>}
                  <div>
                    <h3>{title}</h3>
                    <p>{item.wristSizeCm} cm · {composition.stoneCount} piezas · {composition.plates.map((plate) => plateLabel(plate.name)).join(", ")}</p>
                    <ul className={styles.cartMaterials}>
                      {composition.materials.map(({ name, diameterMm, finish, count }) => (
                        <li key={JSON.stringify([name, diameterMm, finish])}>
                          {materialLabel(name)} · {diameterMm} mm{finish === "matte" ? " · Mate" : ""} · {count}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className={styles.cartLine}>
                  <div className={styles.cartQuantity} role="group" aria-label={`Cantidad de ${title}`}>
                    <button type="button" aria-label={`Reducir cantidad de ${title}`} disabled={item.quantity === 1}
                      onClick={() => onChangeQuantity(item.id, -1)}>−</button>
                    <output aria-label={`Cantidad de ${title}`}>{item.quantity}</output>
                    <button type="button" aria-label={`Aumentar cantidad de ${title}`}
                      onClick={() => onChangeQuantity(item.id, 1)}>+</button>
                  </div>
                  <span>{formatPesos(unitPrice)} MXN por unidad</span>
                  <strong>{formatPesos(unitPrice * item.quantity)} MXN</strong>
                  <button className={styles.checkoutBack} type="button" aria-label={`Eliminar ${title}`}
                    onClick={() => {
                      onRemove(item.id);
                      heading.current?.focus();
                    }}>Eliminar</button>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <dl className={styles.checkoutSubtotal}>
        <dt>Subtotal del carrito</dt>
        <dd>{formatPesos(subtotal)} MXN</dd>
      </dl>
      <div className={styles.summaryActions}>
        <button type="button" className={styles.checkoutBack} onClick={onBack}>Regresar al builder</button>
        <button type="button" className={styles.renderButton} onClick={onCheckout}
          disabled={items.length === 0}>Comprar</button>
      </div>
    </section>
  );
}
