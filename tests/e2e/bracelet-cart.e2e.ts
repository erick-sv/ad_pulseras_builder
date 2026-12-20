import { expect, test } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

test("persists distinct cart designs across reloads and allows removal", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const wrist = page.getByRole("combobox", { name: "Circunferencia de muñeca" });
  await wrist.selectOption("15");
  await page.getByRole("combobox", { name: "Tamaño de piedra" }).selectOption("10");
  const add = page.getByRole("button", { name: "Agregar al carrito", exact: true });
  await editorTab(page, "Resumen").click();
  await add.click();
  await editorTab(page, "Talla y diámetro").click();
  await wrist.selectOption("16");
  await editorTab(page, "Resumen").click();
  await add.click();

  await page.reload();
  await page.getByRole("button", { name: "Carrito, 2 artículos" }).click();
  const cart = page.getByRole("region", { name: "Carrito", exact: true });
  await expect(cart.getByRole("heading", { name: /^Pulsera / })).toHaveCount(2);
  await expect(cart.getByText(/15 cm · 15 piezas/)).toBeVisible();
  await expect(cart.getByText(/16 cm · 16 piezas/)).toBeVisible();
  await expect(cart.getByText("$7,000 MXN", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await cart.getByRole("button", { name: "Eliminar Pulsera 1", exact: true }).click();
  await expect(cart.getByText(/15 cm · 15 piezas/)).toHaveCount(0);
  await expect(cart.getByText(/16 cm · 16 piezas/)).toBeVisible();
  await cart.getByRole("button", { name: "Eliminar Pulsera 1", exact: true }).click();
  await expect(cart.getByText("El carrito está vacío.")).toBeVisible();
  await expect(cart.getByRole("button", { name: "Comprar", exact: true })).toBeDisabled();
  await page.reload();
  await expect(page.getByRole("button", { name: "Carrito, 0 artículos" })).toBeVisible();
});
