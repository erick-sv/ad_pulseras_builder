import { createRoot } from "react-dom/client";
import { useStore } from "zustand";
import { createBraceletStore } from "../../../src/application/braceletStore";
import { demoStoneByName } from "../../../src/catalog/demoStoneCatalog";
import { logoPlates } from "../../../src/domain/replaceLogoPlate";
import { wristSizesCm } from "../../../src/domain/wristSize";
import { findWristSizeReference } from "../../../src/domain/wristSizeReferences";
import { BraceletDemo } from "../../../src/presentation/BraceletDemo";
import { StoneDiameterControl } from "../../../src/presentation/StoneDiameterControl";
import styles from "../../../src/presentation/BraceletDemo.module.scss";

const jade = demoStoneByName("Jade", 8);
const store = createBraceletStore([jade, logoPlates.chica, jade]);

function SampleControls() {
  const { wristSizeCm, loadWristReference, setWristSize, stoneDiameterMm, setStoneDiameter } = useStore(store);
  const wristReference = findWristSizeReference(wristSizeCm);

  return (
    <>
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
    </>
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("Missing React root element");
createRoot(root).render(<BraceletDemo braceletStore={store} sizing={<SampleControls />} />);
