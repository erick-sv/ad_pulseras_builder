import { chromium, expect, test, type Locator } from "@playwright/test";
import { chooseBraceletView } from "./fixtures/view-controls";
import { editorTab } from "./fixtures/editor-tabs";

async function countStonePixels(canvas: Locator) {
  return canvas.evaluate((source: HTMLCanvasElement) => {
    const bitmap = document.createElement("canvas");
    bitmap.width = Math.ceil(source.clientWidth);
    bitmap.height = Math.ceil(source.clientHeight);
    const context = bitmap.getContext("2d");
    if (!context) throw new Error("Cannot sample the studio image");
    context.drawImage(source, 0, 0, bitmap.width, bitmap.height);
    const pixels = context.getImageData(0, 0, bitmap.width, bitmap.height).data;
    let jade = 0;
    let jasper = 0;
    for (let offset = 0; offset < pixels.length; offset += 4) {
      const red = pixels[offset];
      const green = pixels[offset + 1];
      const blue = pixels[offset + 2];
      if (green > 25 && green > red * 1.18 && green > blue * 1.08) jade++;
      if (red > 25 && red > green * 1.55 && red > blue * 1.2) jasper++;
    }
    return { jade, jasper };
  });
}

for (const viewport of [
  { width: 1280, height: 900 },
  { width: 320, height: 900 },
  { width: 667, height: 320 },
]) {
  test(`opens the studio at ${viewport.width}×${viewport.height} and restores the editor`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize(viewport);
    await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
    await editorTab(page, "Talla y diámetro").click();
    await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption("20");
    await page.getByRole("button", { name: "Cargar muestra" }).click();
    await editorTab(page, "Catálogo").click();
    await page.getByRole("button", { name: "Jade · 10 mm · Pieza 3", exact: true }).press("Enter");
    await page.getByRole("button", { name: "Usar jaspe rojo · 10 mm", exact: true }).click();
    const selected = page.getByRole("button", { name: "Jaspe rojo · 10 mm · Pieza 3", exact: true });
    await selected.press("Enter");
    const sequence = page.getByRole("region", { name: "Piezas de la pulsera" });
    const before = await sequence.getByRole("listitem").allTextContents();

    const editorCanvas = page.getByRole("region", { name: "Visor 3D" }).locator("canvas");
    const orientation = "42.000,65.000";
    await chooseBraceletView(page, "Derecha");
    await expect(editorCanvas).toHaveAttribute("data-camera-orientation", orientation, { timeout: 15_000 });
    const initialDistance = await editorCanvas.getAttribute("data-camera-distance");
    await editorCanvas.hover();
    await page.mouse.wheel(0, -120);
    await expect(editorCanvas).not.toHaveAttribute("data-camera-distance", initialDistance!);
    const distance = await editorCanvas.getAttribute("data-camera-distance");

    await editorTab(page, "Resumen").click();
    const open = page.getByRole("button", { name: "Ver render", exact: true });
    const dialog = page.getByRole("dialog", { name: "Render de estudio" });
    const close = dialog.getByRole("button", { name: "Cerrar" });
    await expect(page.locator("canvas")).toHaveCount(1);
    await open.press("Enter");
    await expect(dialog).toBeVisible();
    await expect(close).toBeFocused();

    const studioCanvas = dialog.locator("canvas");
    await expect(studioCanvas).toBeVisible();
    await expect(close).toBeInViewport({ ratio: 1 });
    await expect.poll(() => studioCanvas.evaluate((canvas: HTMLCanvasElement) =>
      canvas.width / canvas.getBoundingClientRect().width), { timeout: 15_000 }).toBeGreaterThan(1.4);
    await expect(studioCanvas).toBeInViewport({ ratio: 1 });
    await page.waitForLoadState("networkidle");
    // Keep the validated frame as the baseline while textures finish loading.
    let jasperPixels = 0;
    await expect.poll(async () => {
      const { jade, jasper } = await countStonePixels(studioCanvas);
      jasperPixels = jasper;
      return jade > 40 && jasper > 40;
    }, { timeout: 15_000 }).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
    await expect(page.locator("canvas")).toHaveCount(1);
    await expect(editorCanvas).toHaveAttribute("data-camera-orientation", orientation);
    await expect(editorCanvas).toHaveAttribute("data-camera-distance", distance!);
    await editorTab(page, "Catálogo").click();
    await expect(sequence.getByRole("listitem")).toHaveText(before);
    await expect(selected).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("button", { name: "Usar jade · 10 mm", exact: true }).click();
    await expect(sequence.getByRole("button", { name: "Jade · 10 mm · Pieza 3", exact: true })).toHaveCount(1);
    await editorTab(page, "Resumen").click();
    await open.click();
    await page.waitForLoadState("networkidle");
    await expect.poll(async () => {
      const { jade, jasper } = await countStonePixels(studioCanvas);
      return jade > 40 && jasper < jasperPixels;
    }, { timeout: 15_000 }).toBe(true);
    await close.click();
    await expect(open).toBeFocused();
  });
}

test("explains the studio fallback and allows returning to editing", async ({ baseURL }) => {
  const browser = await chromium.launch({ args: ["--disable-webgl"] });
  try {
    const page = await browser.newPage({ baseURL });
    await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
    await editorTab(page, "Resumen").click();
    const open = page.getByRole("button", { name: "Ver render", exact: true });
    await open.click();

    const dialog = page.getByRole("dialog", { name: "Render de estudio" });
    await expect(dialog.getByRole("status")).toContainText("El render de estudio necesita WebGL.");
    await dialog.getByRole("button", { name: "Cerrar" }).click();
    await expect(open).toBeFocused();
    await editorTab(page, "Catálogo").click();
    await page.getByRole("button", { name: "Jade · 8 mm · Pieza 1", exact: true }).press("Enter");
    await expect(page.getByRole("button", { name: "Usar jade · 8 mm" })).toBeEnabled();
  } finally {
    await browser.close();
  }
});
