import { createRoot } from "react-dom/client";
import { BraceletBuilder } from "./BraceletBuilder";

const root = document.getElementById("root");

if (root === null) {
  throw new Error("Missing React root element");
}

createRoot(root).render(<BraceletBuilder />);
