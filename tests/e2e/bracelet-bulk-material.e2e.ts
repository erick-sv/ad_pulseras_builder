import { expect, test } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

test("applies one material to every stone and keeps the plate, size and individual mode", async ({ page }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption("20");
  await page.getByRole("combobox", { name: "Tamaño de piedra" }).selectOption("10");

  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  const initialCount = await pieces.getByRole("button", { name: /· 10 mm · Pieza / }).count();
  expect(initialCount).toBeGreaterThan(0);
  // Exercise the retained action only in this test while placement is pending.
  const action = page.getByText("Aplicar a todas las piedras", { exact: true });
  await expect(action).toBeHidden();
  await action.evaluate((button) => button.parentElement!.removeAttribute("hidden"));
  const bulk = page.getByRole("button", { name: "Aplicar a todas las piedras" });
  const pink = page.getByRole("button", { name: "Usar ágata rosa · 10 mm" });
  await expect(pink).toBeDisabled();
  await bulk.click();
  await expect(bulk).toHaveAttribute("aria-pressed", "true");
  await pink.click();
  await expect(pink).toHaveAttribute("aria-pressed", "true");

  await expect(pieces.getByRole("button", { name: /^Ágata rosa · 10 mm · Pieza / })).toHaveCount(initialCount);
  await expect(pieces.getByRole("listitem").first()).toHaveText("Placa chica .925");
  await expect(editorTab(page, "Talla y diámetro")).toContainText("20 cm");
  await pieces.getByRole("button", { name: "Ágata rosa · 10 mm · Pieza 2", exact: true }).press("Enter");
  await expect(bulk).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Usar ágata azul · 10 mm" }).click();
  await expect(pieces.getByRole("button", { name: /^Ágata azul · 10 mm · Pieza / })).toHaveCount(1);
  await expect(pieces.getByRole("button", { name: /^Ágata rosa · 10 mm · Pieza / })).toHaveCount(initialCount - 1);
});
