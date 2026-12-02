import { createRoot } from "react-dom/client";

const root = document.getElementById("root");

if (root === null) {
  throw new Error("Missing React root element");
}

createRoot(root).render(
  <main>
    <h1>Configurador de pulseras</h1>
  </main>,
);
