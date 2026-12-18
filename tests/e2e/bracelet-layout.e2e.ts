import { expect, test } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

const tabs = ["Cuentas", "Catálogo", "Talla y diámetro", "Placa", "Patrones", "Resumen"];

test("shows one editor panel below the viewer at desktop, tablet and mobile widths", async ({ page }) => {
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  const viewer = page.locator("canvas");
  const tablist = page.getByRole("tablist", { name: "Edición de la pulsera" });

  for (const width of [1280, 900, 767, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(tablist.getByRole("tab")).toHaveText(tabs);
    const canvasBox = await viewer.boundingBox();
    const tablistBox = await tablist.boundingBox();
    expect(tablistBox!.y).toBeGreaterThanOrEqual(canvasBox!.y + canvasBox!.height);

    for (const name of tabs) {
      const tab = editorTab(page, name);
      const box = await tab.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
      await tab.click();
      await expect(page.getByRole("tabpanel")).toHaveCount(1);
      await expect(page.getByRole("tabpanel", { name, exact: true })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  }
});

test("includes the disabled catalog panel in the initial keyboard tab order", async ({ page }) => {
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  const accounts = editorTab(page, "Cuentas");
  const catalog = editorTab(page, "Catálogo");
  const panel = page.getByRole("tabpanel", { name: "Catálogo", exact: true });

  await expect(accounts).toHaveAttribute("aria-selected", "true");
  await accounts.press("ArrowRight");
  await expect(catalog).toBeFocused();
  await expect(panel).toContainText("Selecciona una cuenta para cambiar su material.");
  await expect(panel.getByRole("button", { name: "Usar jade · 8 mm" })).toBeDisabled();
  await page.keyboard.press("Tab");
  await expect(panel).toBeFocused();
  await expect(panel).toHaveCSS("outline-width", "2px");
  await page.keyboard.press("Shift+Tab");
  await expect(catalog).toBeFocused();
});

test("navigates tabs by keyboard and retains selection, history and the camera", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  const accounts = editorTab(page, "Cuentas");
  const catalog = editorTab(page, "Catálogo");
  const summary = editorTab(page, "Resumen");
  const canvas = page.locator("canvas");

  await expect(accounts).toHaveAttribute("aria-selected", "true");
  await expect(accounts).toHaveAttribute("tabindex", "0");
  await page.getByRole("button", { name: "Derecha", exact: true }).click();
  await expect(canvas).toHaveAttribute("data-camera-orientation", "118.000,65.000", { timeout: 10_000 });
  await page.getByRole("button", { name: "Agregar jaspe rojo · 8 mm" }).click();
  await page.getByRole("button", { name: "Agregar lapislázuli · 8 mm" }).click();

  const undo = page.getByRole("button", { name: "Deshacer" });
  const redo = page.getByRole("button", { name: "Rehacer" });
  await undo.click();
  await expect(redo).toBeEnabled();

  await page.evaluate(() => window.scrollTo(0, 0));
  const initialScene = await canvas.screenshot();
  await canvas.hover();
  await page.mouse.wheel(0, -450);
  await expect.poll(() => canvas.screenshot()).not.toEqual(initialScene);
  const zoomedScene = await canvas.screenshot();

  await accounts.focus();
  await page.keyboard.press("ArrowRight");
  await expect(catalog).toBeFocused();
  await expect(catalog).toHaveCSS("outline-width", "2px");
  await expect(catalog).toHaveAttribute("aria-selected", "true");
  await expect(accounts).toHaveAttribute("tabindex", "-1");
  await expect(page.getByRole("button", { name: "Usar jaspe rojo · 8 mm" })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("End");
  await expect(summary).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("tabpanel", { name: "Resumen" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(summary).toBeFocused();
  await page.keyboard.press("Home");
  await expect(accounts).toBeFocused();

  const list = page.getByRole("region", { name: "Piezas de la pulsera" });
  await expect(list.getByRole("button", { name: "Jaspe rojo · 8 mm · Pieza 4" })).toHaveAttribute("aria-pressed", "true");
  await expect(canvas).toHaveAttribute("data-camera-orientation", "118.000,65.000");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => canvas.screenshot()).toEqual(zoomedScene);

  await redo.click();
  await expect(list.getByRole("button", { name: "Lapislázuli · 8 mm · Pieza 5" })).toHaveAttribute("aria-pressed", "true");
  await undo.click();
  await undo.click();
  await expect(list.getByRole("listitem")).toHaveCount(3);
});
