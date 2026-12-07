import {
  DndContext, PointerSensor, pointerWithin,
  useDraggable, useDroppable, useSensor, useSensors,
} from "@dnd-kit/core";
import { useRef } from "react";
import type { BraceletPiece, Stone } from "../domain/replaceLogoPlate";
import styles from "./BraceletDemo.module.scss";

interface PieceListProps {
  readonly pieces: readonly BraceletPiece[];
  readonly stoneColors: Readonly<Record<string, string>>;
  readonly selectedStoneIndex: number | null;
  readonly onSelectStone: (index: number) => void;
  readonly onSwapStones: (from: number, to: number) => boolean;
}

function StoneRow({ stone, color, index, selected, onSelect, onMove, registerHandle }: {
  readonly stone: Stone;
  readonly color: string;
  readonly index: number;
  readonly selected: boolean;
  readonly onSelect: () => void;
  readonly onMove: (direction: -1 | 1) => void;
  readonly registerHandle: (index: number, handle: HTMLButtonElement | null) => void;
}) {
  const drag = useDraggable({ id: index });
  const drop = useDroppable({ id: index });

  const label = `${stone.name} · ${stone.diameterMm} mm · Pieza ${index + 1}`;

  return (
    <li ref={drop.setNodeRef} className={drop.isOver && !drag.isDragging ? styles.dropTarget : undefined}>
      <button className={styles.stone} type="button" title={label} aria-pressed={selected} onClick={onSelect}>
        <span className={styles.visuallyHidden}>{label}</span>
        <span className={styles.stoneSwatch} style={{ backgroundColor: color }} aria-hidden="true" />
        <span aria-hidden="true">{index + 1}</span>
      </button>
      <button
        {...drag.attributes}
        {...drag.listeners}
        ref={(node) => {
          drag.setNodeRef(node);
          registerHandle(index, node);
        }}
        className={styles.dragHandle}
        type="button"
        aria-label={`Mover cuenta de la pieza ${index + 1}`}
        aria-keyshortcuts="ArrowUp ArrowDown"
        onKeyDown={(event) => {
          if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault();
            if (!event.repeat) onMove(event.key === "ArrowUp" ? -1 : 1);
          }
        }}
        style={drag.transform ? { transform: `translate3d(${drag.transform.x}px, ${drag.transform.y}px, 0)` } : undefined}
      >
        <span aria-hidden="true">⠿</span>
      </button>
    </li>
  );
}

export function BraceletPieceList({ pieces, stoneColors, selectedStoneIndex, onSelectStone, onSwapStones }: PieceListProps) {
  const handles = useRef(new Map<number, HTMLButtonElement>());
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const stoneIndices = pieces.flatMap((piece, index) => piece.kind === "stone" ? [index] : []);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      accessibility={{
        screenReaderInstructions: {
          draggable: "Con el botón Mover enfocado, pulsa Flecha arriba o Flecha abajo para intercambiar la cuenta.",
        },
      }}
      onDragEnd={({ active, over }) => {
        if (typeof active.id === "number" && typeof over?.id === "number" && active.id !== over.id) {
          onSwapStones(active.id, over.id);
        }
      }}
    >
      <ol className={styles.pieces} role="list">
        {pieces.map((piece, index) => piece.kind === "stone" ? (
          <StoneRow
            key={index}
            stone={piece}
            color={stoneColors[piece.name] ?? "#51635c"}
            index={index}
            selected={selectedStoneIndex === index}
            onSelect={() => onSelectStone(index)}
            registerHandle={(position, handle) => {
              if (handle) handles.current.set(position, handle);
              else handles.current.delete(position);
            }}
            onMove={(direction) => {
              const target = stoneIndices[stoneIndices.indexOf(index) + direction];
              if (target !== undefined && onSwapStones(index, target)) {
                handles.current.get(target)?.focus();
              }
            }}
          />
        ) : <li key={index}>{piece.name}</li>)}
      </ol>
    </DndContext>
  );
}
