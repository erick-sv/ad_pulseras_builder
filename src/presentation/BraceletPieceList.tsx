import {
  closestCenter, DndContext, KeyboardSensor, PointerSensor, pointerWithin,
  useDraggable, useDroppable, useSensor, useSensors,
  type CollisionDetection, type KeyboardCoordinateGetter,
} from "@dnd-kit/core";
import type { BraceletPiece, Stone } from "../domain/replaceLogoPlate";
import styles from "./BraceletDemo.module.scss";

interface PieceListProps {
  readonly pieces: readonly BraceletPiece[];
  readonly selectedStoneIndex: number | null;
  readonly onSelectStone: (index: number) => void;
  readonly onSwapStones: (from: number, to: number) => void;
}

const findTarget: CollisionDetection = (args) =>
  args.pointerCoordinates ? pointerWithin(args) : closestCenter(args);

const keyboardCoordinates: KeyboardCoordinateGetter = (event, { currentCoordinates, context }) => {
  const direction = event.code === "ArrowDown" ? 1 : event.code === "ArrowUp" ? -1 : 0;
  if (direction === 0) return undefined;
  event.preventDefault();

  const rows = [...context.droppableRects.entries()].sort(([, a], [, b]) => a.top - b.top);
  const index = rows.findIndex(([id]) => id === (context.over?.id ?? context.active?.id));
  const current = rows[index]?.[1];
  const target = rows[index + direction]?.[1];
  if (!current || !target) return undefined;

  return { x: currentCoordinates.x, y: currentCoordinates.y + target.top - current.top };
};

function StoneRow({ stone, index, selected, onSelect }: {
  readonly stone: Stone;
  readonly index: number;
  readonly selected: boolean;
  readonly onSelect: () => void;
}) {
  const drag = useDraggable({ id: index });
  const drop = useDroppable({ id: index });

  return (
    <li ref={drop.setNodeRef} className={drop.isOver && !drag.isDragging ? styles.dropTarget : undefined}>
      <button className={styles.stone} type="button" aria-pressed={selected} onClick={onSelect}>
        {stone.name} · {stone.diameterMm} mm · Pieza {index + 1}
      </button>
      <button
        {...drag.attributes}
        {...drag.listeners}
        ref={drag.setNodeRef}
        className={styles.dragHandle}
        type="button"
        aria-label={`Mover cuenta de la pieza ${index + 1}`}
        style={drag.transform ? { transform: `translate3d(${drag.transform.x}px, ${drag.transform.y}px, 0)` } : undefined}
      >
        Mover
      </button>
    </li>
  );
}

export function BraceletPieceList({ pieces, selectedStoneIndex, onSelectStone, onSwapStones }: PieceListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: keyboardCoordinates }),
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={findTarget}
      accessibility={{
        screenReaderInstructions: {
          draggable: "Pulsa Espacio para tomar la cuenta, flechas arriba o abajo para moverla, Espacio para soltarla y Escape para cancelar.",
        },
      }}
      onDragEnd={({ active, over }) => {
        if (typeof active.id === "number" && typeof over?.id === "number" && active.id !== over.id) {
          onSwapStones(active.id, over.id);
        }
      }}
    >
      <ol>
        {pieces.map((piece, index) => piece.kind === "stone" ? (
          <StoneRow
            key={index}
            stone={piece}
            index={index}
            selected={selectedStoneIndex === index}
            onSelect={() => onSelectStone(index)}
          />
        ) : <li key={index}>{piece.name}</li>)}
      </ol>
    </DndContext>
  );
}
