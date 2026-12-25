import { defineConfig } from "vite";
import catalog from "./public/catalog/materials.json" with { type: "json" };

export default defineConfig({
  define: { __AD_CATALOG__: JSON.stringify(catalog) },
  base: process.env.GITHUB_PAGES === "true" ? "/ad_pulseras_builder/" : "/",
  oxc: {
    jsx: { runtime: "automatic" },
  },
});
