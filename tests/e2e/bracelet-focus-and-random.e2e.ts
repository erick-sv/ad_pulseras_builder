import { expect, test } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

test("focuses a selected stone and generates a new design without changing the bracelet dimensions", async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption("20");
  await page.getByRole("combobox", { name: "Tamaño de piedra" }).selectOption("10");

  const canvas = page.getByRole("region", { name: "Visor 3D" }).locator("canvas");
  await expect(canvas).toHaveAttribute("data-camera-aim", "0.000,0.000,0.000", { timeout: 15_000 });
  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  const stones = pieces.getByRole("button", { name: /· 10 mm · Pieza / });
  const initialDistance = (await canvas.getAttribute("data-camera-distance"))!;
  const stone = pieces.getByRole("button", { name: "Ágata negra · 10 mm · Pieza 2", exact: true });
  await stone.press("Enter");
  await expect(canvas).not.toHaveAttribute("data-camera-aim", "0.000,0.000,0.000");

  await canvas.hover();
  for (let step = 0; step < 16; step++) await page.mouse.wheel(0, -120);
  await expect(canvas).toHaveAttribute("data-camera-distance", "4.0000");
  await expect(page.getByRole("button", { name: "Centrar pulsera" })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(canvas).toHaveAttribute("data-camera-aim", "0.000,0.000,0.000");
  await expect(canvas).toHaveAttribute("data-camera-distance", initialDistance);
  await expect(stone).toHaveAttribute("aria-pressed", "true");
  await stone.press("Enter");
  await expect(canvas).not.toHaveAttribute("data-camera-aim", "0.000,0.000,0.000");

  await canvas.click({ position: { x: 10, y: 10 } });
  await expect(canvas).toHaveAttribute("data-camera-aim", "0.000,0.000,0.000");
  await expect(stone).toHaveAttribute("aria-pressed", "true");
  const before = await stones.count();
  // Exercise the retained action only in this test while placement is pending.
  const action = page.getByText("Generar otro diseño", { exact: true });
  await expect(action).toBeHidden();
  await action.evaluate((button) => button.parentElement!.removeAttribute("hidden"));
  await page.getByRole("button", { name: "Generar otro diseño" }).click();
  await expect(stones).toHaveCount(before);
  await expect(pieces.getByRole("button", { name: /^Ágata negra ·/ })).not.toHaveCount(before);
  await expect(pieces.getByRole("listitem").first()).toHaveText("Placa chica .925");
  await expect(editorTab(page, "Talla y diámetro")).toContainText("20 cm · 10 mm");
});
