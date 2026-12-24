import { plateLabel } from "./plateLabel";
import { materialLabel } from "./materialLabel";
import type { BraceletPiece } from "../domain/replaceLogoPlate";
import styles from "./BraceletDemo.module.scss";

interface PieceListProps {
  readonly pieces: readonly BraceletPiece[];
  readonly stoneColors: Readonly<Record<string, string>>;
  readonly selectedPieceIndex: number | null;
  readonly onSelectPiece: (index: number) => void;
}

export function BraceletPieceList({ pieces, stoneColors, selectedPieceIndex, onSelectPiece }: PieceListProps) {
  return (
    <ol className={styles.pieces} role="list">
      {pieces.map((piece, index) => {
        if (piece.kind === "logo-plate") {
          return (
            <li key={index}>
              <button className={styles.stone} type="button"
                aria-pressed={selectedPieceIndex === index} onClick={() => onSelectPiece(index)}>
                {plateLabel(piece.name)}
              </button>
            </li>
          );
        }

        const label = `${materialLabel(piece.name)} · ${piece.diameterMm} mm · Pieza ${index + 1}`;
        return (
          <li key={index}>
            <button className={styles.stone} type="button" title={label}
              aria-pressed={selectedPieceIndex === index} onClick={() => onSelectPiece(index)}>
              <span className={styles.visuallyHidden}>{label}</span>
              <span className={styles.stoneSwatch} style={{ backgroundColor: stoneColors[piece.name] ?? "#51635c" }} aria-hidden="true" />
              <span aria-hidden="true">{index + 1}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
