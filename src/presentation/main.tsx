import { createRoot } from "react-dom/client";
import { BraceletDemo } from "./BraceletDemo";

const root = document.getElementById("root");

if (root === null) {
  throw new Error("Missing React root element");
}

createRoot(root).render(<BraceletDemo />);
