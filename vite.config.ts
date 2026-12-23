import { defineConfig } from "vite";

export default defineConfig({
  base: process.env.GITHUB_PAGES === "true" ? "/ad_pulseras_builder/" : "/",
  oxc: {
    jsx: { runtime: "automatic" },
  },
});
