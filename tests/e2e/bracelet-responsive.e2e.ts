import { expect, test } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";
import { chooseBraceletView } from "./fixtures/view-controls";

test("keeps compact materials by the viewer and hides angles until requested", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption("20");
  await page.getByRole("combobox", { name: "Tamaño de piedra" }).selectOption("10");
  const sizeTab = editorTab(page, "Talla y diámetro");
  await expect(sizeTab.getByText("20 cm · 10 mm", { exact: true })).toBeVisible();
  expect((await sizeTab.boundingBox())!.height).toBe(44);
  await expect(page.getByText("Ajuste pendiente de verificar.", { exact: true })).toHaveCount(0);
  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  await expect(pieces).toHaveCSS("clip-path", "inset(50%)");
  await pieces.getByRole("button", { name: "Ágata negra · 10 mm · Pieza 2", exact: true }).press("Enter");
  const materials = page.getByRole("group", { name: "Materiales AD" });
  await expect(page.getByText("Apariencia de referencia.", { exact: true })).toHaveCount(0);
  const material = materials.getByRole("button", { name: "Usar ágata rosa · 10 mm" });
  const box = (await material.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeLessThan(160);
  const sample = (await material.locator("span").first().boundingBox())!;
  expect(sample.width).toBeCloseTo(sample.height);
  await expect(material.locator("span").first()).toHaveCSS("background-image", /url\(/);
  await expect(materials.getByText("Ágata mixta", { exact: true })).toBeHidden();
  await expect(materials.getByText("Ágata negra mate", { exact: true })).toBeVisible();
  await expect(materials.getByText(/Dragon Vein|Mixed|Perlin Tourmaline/)).toHaveCount(0);
  await expect(page.getByText("Selecciona una pieza para cambiarla.")).toHaveCount(0);
  await expect(page.getByText("Aplicar a todas las piedras")).toBeHidden();
  await expect(page.getByText("Generar otro diseño")).toBeHidden();
  await expect(page.getByRole("heading", { name: "Visor 3D" })).toHaveCount(0);
  const canvas = page.getByRole("region", { name: "Visor 3D" }).locator("canvas");
  const toggle = page.getByRole("button", { name: /^Vistas ·/ });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("group", { name: "Ángulos de la pulsera" })).toBeHidden();
  await chooseBraceletView(page, "Atrás");
  await expect(toggle).toHaveText("Vistas · Atrás");
  await expect(toggle).toBeFocused();
  await expect(canvas).toHaveAttribute("data-camera-orientation", "-164.000,65.000");

  await page.setViewportSize({ width: 1024, height: 768 });
  await expect.poll(async () => (await materials.boundingBox())!.x)
    .toBeGreaterThan((await canvas.boundingBox())!.x + (await canvas.boundingBox())!.width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1024);
});
