import { expect, test } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

test("prefills confirmed measurements and edits individual stones only in the catalog", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");
  const wrist = page.getByRole("combobox", { name: "Circunferencia de muñeca" });
  const diameter = page.getByRole("combobox", { name: "Tamaño de piedra" });
  const viewer = page.getByRole("region", { name: "Visor 3D" });
  await expect(viewer).toHaveCount(0);
  await wrist.selectOption("15");
  await expect(viewer).toHaveCount(0);
  await diameter.selectOption("10");
  await expect(page.getByRole("status")).toHaveText("Esta combinación todavía no está disponible.");
  await expect(viewer).toHaveCount(0);

  await diameter.selectOption("8");
  await expect(viewer.locator("canvas")).toBeVisible();
  await expect(page.getByRole("tablist").getByRole("tab")).toHaveText(["Catálogo", "Talla y diámetro", "Placa", "Resumen"]);
  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  const first = pieces.getByRole("button", { name: "Jade · 8 mm · Pieza 2", exact: true });
  await expect(pieces.getByRole("listitem")).toHaveCount(22);
  await first.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Usar jaspe rojo · 8 mm" }).click();
  const jasper = pieces.getByRole("button", { name: "Jaspe rojo · 8 mm · Pieza 2", exact: true });
  await expect(jasper).toHaveAttribute("aria-pressed", "true");
  await expect(pieces.getByRole("listitem")).toHaveCount(22);
  await expect(pieces.getByRole("listitem").first()).toHaveText("Placa chica");

  await editorTab(page, "Talla y diámetro").click();
  await wrist.selectOption("20");
  await expect(page.getByText(/Tu pulsera sigue en 15 cm con piedras de 8 mm/)).toBeVisible();
  await editorTab(page, "Catálogo").click();
  await expect(jasper).toHaveAttribute("aria-pressed", "true");

  await editorTab(page, "Talla y diámetro").click();
  await diameter.selectOption("10");
  await editorTab(page, "Resumen").click();
  const summary = page.getByRole("region", { name: "Resumen de la pulsera" });
  await expect(summary.getByText("20 cm", { exact: true })).toBeVisible();
  await expect(summary.getByText("Jade · 10 mm · 19", { exact: true })).toBeVisible();
  await expect(summary).toContainText("Placa grande");
  await expect(summary).not.toContainText("Jaspe rojo");
  await editorTab(page, "Catálogo").click();
  await expect(pieces.getByRole("button", { pressed: true })).toHaveCount(0);
  await expect(pieces.getByRole("listitem")).toHaveCount(20);
});
