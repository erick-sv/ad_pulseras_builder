import { expect, test } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

test("offers one Jade finish and changes material without a success message", async ({ page }) => {
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  await editorTab(page, "Catálogo").click();
  const catalog = page.getByRole("tabpanel", { name: "Catálogo" });
  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  const jade = pieces.getByRole("button", { name: "Jade · 8 mm · Pieza 1", exact: true });

  await jade.press("Enter");
  await expect(jade).toHaveAttribute("aria-pressed", "true");
  await expect(catalog.getByRole("combobox", { name: "Acabado de la pieza" })).toHaveCount(0);

  await catalog.getByRole("button", { name: "Usar jaspe rojo · 8 mm" }).click();
  await expect(pieces.getByRole("button", { name: "Jaspe rojo · 8 mm · Pieza 1", exact: true }))
    .toHaveAttribute("aria-pressed", "true");
  await expect(catalog.getByText("Pieza actualizada.", { exact: true })).toHaveCount(0);

  await editorTab(page, "Resumen").click();
  const summary = page.getByRole("region", { name: "Resumen de la pulsera" });
  await expect(summary.getByText("Jade · 8 mm · 1", { exact: true })).toBeVisible();
  await expect(summary.getByText("Jaspe rojo · 8 mm · 1", { exact: true })).toBeVisible();
});
