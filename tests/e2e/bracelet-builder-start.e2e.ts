import { expect, test } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

test("creates a bracelet from a confirmed combination and protects the design when changing measurements", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");
  const wrist = page.getByRole("combobox", { name: "Circunferencia de muñeca" });
  const diameter = page.getByRole("combobox", { name: "Tamaño de piedra" });
  const create = page.getByRole("button", { name: "Crear pulsera" });
  const viewer = page.getByRole("region", { name: "Visor 3D" });
  await expect(viewer).toHaveCount(0);
  await wrist.selectOption("15");
  await expect(create).toBeDisabled();
  await diameter.selectOption("10");
  await expect(page.getByRole("status")).toHaveText("Esta combinación todavía no está disponible.");
  await expect(create).toBeDisabled();
  await diameter.selectOption("8");
  await create.click();
  await expect(viewer.locator("canvas")).toBeVisible();
  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  await expect(pieces.getByRole("listitem")).toHaveCount(22);
  await page.getByRole("button", { name: "Agregar jade · 8 mm" }).click();
  await expect(pieces.getByRole("listitem")).toHaveCount(23);

  await editorTab(page, "Talla y diámetro").click();
  await wrist.selectOption("20");
  await diameter.selectOption("10");
  const change = page.getByRole("button", { name: "Cambiar medidas" });
  page.once("dialog", (dialog) => dialog.dismiss());
  await change.click();
  await editorTab(page, "Resumen").click();
  const summary = page.getByRole("region", { name: "Resumen de la pulsera" });
  await expect(summary.getByText("15 cm", { exact: true })).toBeVisible();
  await expect(summary.getByText("Jade · 8 mm · 22", { exact: true })).toBeVisible();

  await editorTab(page, "Talla y diámetro").click();
  page.once("dialog", (dialog) => dialog.accept());
  await change.click();
  await editorTab(page, "Resumen").click();
  await expect(summary.getByText("20 cm", { exact: true })).toBeVisible();
  await expect(summary.getByText("Jade · 10 mm · 19", { exact: true })).toBeVisible();
  await expect(summary).toContainText("Placa grande");
});
