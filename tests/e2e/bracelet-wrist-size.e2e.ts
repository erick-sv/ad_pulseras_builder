import { expect, test } from "@playwright/test";

test("registers a wrist size without changing the selected piece or camera", async ({ page }) => {
  await page.goto("/");

  const select = page.getByRole("combobox", { name: "Circunferencia de muñeca" });
  await expect(select).toHaveValue("");
  await expect(select.getByRole("option")).toHaveText([
    "Selecciona una medida", "16 cm", "17 cm", "18 cm", "19 cm", "20 cm", "21 cm", "22 cm",
  ]);

  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  const stone = pieces.getByRole("button", { name: "Verde bosque · 8 mm · Pieza 3" });
  await stone.click();
  await page.getByRole("button", { name: "Derecha", exact: true }).click();
  const canvas = page.locator("canvas");
  await expect(canvas).toHaveAttribute("data-camera-orientation", "118.000,65.000", { timeout: 10_000 });
  const before = await pieces.getByRole("listitem").allTextContents();

  await select.selectOption("19");

  await expect(select).toHaveValue("19");
  await expect(select).toHaveAccessibleDescription("Ajuste de fabricación pendiente de verificación.");
  await expect(stone).toHaveAttribute("aria-pressed", "true");
  await expect(pieces.getByRole("listitem")).toHaveText(before);
  await expect(canvas).toHaveAttribute("data-camera-orientation", "118.000,65.000");
});
