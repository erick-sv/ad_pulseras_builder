import { createRoot } from "react-dom/client";
import { useStore } from "zustand";
import { createBraceletStore } from "../../../src/application/braceletStore";
import { BraceletPieceList } from "../../../src/presentation/BraceletPieceList";

const store = createBraceletStore([
  { kind: "stone", name: "Verde bosque", diameterMm: 8 },
  { kind: "logo-plate", name: "Placa con logotipo", dimensionsMm: [12, 8, 2] },
  { kind: "stone", name: "Gris", diameterMm: 8 },
  { kind: "stone", name: "Terracota", diameterMm: 8 },
]);

function Fixture() {
  const { pieces, selectedStoneIndex, selectStone, swapStones } = useStore(store);

  return (
    <BraceletPieceList
      stoneColors={{}}
      pieces={pieces}
      selectedStoneIndex={selectedStoneIndex}
      onSelectStone={selectStone}
      onSwapStones={swapStones}
    />
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("Missing fixture root");
createRoot(root).render(<Fixture />);
