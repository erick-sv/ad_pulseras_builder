import { expect, test } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

const tabs = ["Talla y diámetro", "Catálogo", "Resumen"];

test("shows one editor panel below the viewer at desktop, tablet and mobile widths", async ({ page }) => {
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  const viewer = page.locator("canvas");
  const tablist = page.getByRole("tablist", { name: "Edición de la pulsera" });

  for (const width of [1280, 900, 767, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const menu = tablist.getByRole("tab");
    await expect(menu).toHaveText(tabs);
    const topPositions = await menu.evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().top));
    expect(new Set(topPositions).size).toBe(1);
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

test("navigates catalog and summary by keyboard", async ({ page }) => {
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  const catalog = editorTab(page, "Catálogo");
  const summary = editorTab(page, "Resumen");
  await expect(catalog).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("button", { name: "Usar jade · 8 mm" })).toBeDisabled();
  await catalog.press("End");
  await expect(summary).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("tabpanel", { name: "Resumen" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await summary.press("Home");
  const sizing = editorTab(page, "Talla y diámetro");
  await expect(sizing).toBeFocused();
  await sizing.press("ArrowRight");
  await expect(catalog).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const stone = page.getByRole("button", { name: "Jade · 8 mm · Pieza 1", exact: true });
  await expect(stone).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(stone).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Usar jade · 8 mm" })).toBeEnabled();
});

test("keeps square swatches in one scrollable row and preserves desktop diameters", async ({ page }) => {
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  await page.getByRole("button", { name: "Jade · 8 mm · Pieza 1", exact: true }).press("Enter");
  const materials = page.getByRole("group", { name: "Catálogo de demostración" }).getByRole("button");
  const jasper = page.getByRole("button", { name: "Usar jaspe rojo · 8 mm", exact: true });
  for (const [width, height] of [[320, 720], [390, 844], [768, 1024], [1024, 768]]) {
    await page.setViewportSize({ width, height });
    const tiles = await materials.evaluateAll((buttons) => buttons.map((button) => ({
      y: button.getBoundingClientRect().top,
      fits: button.clientHeight >= 64 && button.scrollWidth <= button.clientWidth && button.scrollHeight <= button.clientHeight,
      fullWidth: button.firstElementChild?.clientWidth === button.clientWidth,
      below: button.children[1].getBoundingClientRect().top > button.children[0].getBoundingClientRect().bottom,
      compact: parseFloat(getComputedStyle(button.children[1]).fontSize) <= 12,
    })));
    expect(tiles.filter(({ y }) => y === tiles[0].y)).toHaveLength(tiles.length);
    expect(tiles.every(({ fits, fullWidth, below, compact }) => fits && fullWidth && below && compact)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await page.setViewportSize({ width: 320, height: 720 });
  await materials.first().focus();
  await expect(materials.last()).not.toBeInViewport();
  for (let i = 1; i < await materials.count(); i++) {
    await page.keyboard.press("Tab");
  }
  await expect(materials.last()).toBeFocused();
  await expect(materials.last()).toBeInViewport();
  await expect(jasper.getByText("Jaspe rojo", { exact: true })).toBeHidden();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await jasper.click();
  await expect(jasper).toHaveAttribute("aria-pressed", "true");
  const label = jasper.getByText("Jaspe rojo", { exact: true });
  await expect(label).toBeVisible();
  await expect(label).toHaveCSS("animation-duration", "0.18s");
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(jasper.getByText("8 mm", { exact: true })).toBeVisible();
});

test("restores selected stones and plates without moving keyboard focus", async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption("15");
  await page.getByRole("combobox", { name: "Tamaño de piedra" }).selectOption("8");

  for (const piece of [/Pieza 2$/, /^Plata \.925 8mm$/]) {
    await page.getByRole("region", { name: "Piezas de la pulsera" }).getByRole("button", { name: piece }).press("Enter");
    const options = page.getByRole("tabpanel").getByRole("button", { name: /^Usar / });
    const last = options.last();
    await last.click();
    await expect(last).toHaveAttribute("aria-pressed", "true");
    await options.first().focus();
    const fullyInRow = () => last.evaluate((button) => {
      const item = button.getBoundingClientRect();
      const row = button.parentElement!.getBoundingClientRect();
      return item.left >= row.left && item.right <= row.right;
    });
    await expect.poll(fullyInRow).toBe(false);
    await editorTab(page, "Resumen").click();
    await editorTab(page, "Catálogo").click();
    await expect(editorTab(page, "Catálogo")).toBeFocused();
    for (const width of [360, 768, 1280, 360]) {
      await page.setViewportSize({ width, height: 800 });
      await expect.poll(fullyInRow).toBe(true);
      if (await page.getByRole("group", { name: "Reemplazar pieza con logotipo" }).isVisible()) {
        const cards = await options.evaluateAll((buttons) => buttons.map((button) => ({
          height: button.getBoundingClientRect().height,
          priceTop: button.querySelector("small")!.getBoundingClientRect().top,
        })));
        expect(cards).toHaveLength(6);
        expect(new Set(cards.map((card) => card.height)).size).toBe(1);
        expect(new Set(cards.map((card) => card.priceTop)).size).toBe(1);
      }
      expect(await options.evaluateAll((items) => items.every((item) =>
        item.scrollWidth <= item.clientWidth && item.scrollHeight <= item.clientHeight))).toBe(true);
    }
  }
});

test("starts light, keeps the catalog mounted and remembers dark mode", async ({ page }) => {
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  const toggle = page.getByRole("switch", { name: "Modo oscuro" });
  const editor = page.getByRole("region", { name: "Edición de la pulsera" });
  await expect(toggle).not.toBeChecked();
  await expect(editor).toHaveCSS("background-color", "rgb(255, 255, 255)");
  const signature = editor.getByText("Make it real", { exact: true });
  await expect(signature).toHaveCSS("position", "absolute");
  await expect(signature).toHaveCSS("pointer-events", "none");
  const title = page.getByRole("heading", { name: "Make it real", level: 1 });
  const size = await title.evaluate((node) => getComputedStyle(node).fontSize);
  const catalogTab = editorTab(page, "Catálogo");
  expect(await catalogTab.evaluate((tab) => getComputedStyle(tab, "::after").height)).toBe("2px");
  await toggle.press("Space");
  expect(await catalogTab.evaluate((tab) => getComputedStyle(tab, "::after").height)).toBe("2px");
  await expect(title).toHaveCSS("font-size", size);
  await expect(editor).toHaveCSS("background-color", "rgb(28, 28, 28)");
  await expect(editorTab(page, "Catálogo")).toHaveAttribute("aria-selected", "true");
  await page.reload();
  await expect(toggle).toBeChecked();
  await toggle.click();
  await page.reload();
  await expect(toggle).not.toBeChecked();
});

test("keeps summary actions filled and limits underlines to tabs in both themes", async ({ page }) => {
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  const summary = editorTab(page, "Resumen");
  await summary.click();
  const panel = page.getByRole("tabpanel", { name: "Resumen" });
  const theme = page.getByRole("switch", { name: "Modo oscuro" });

  for (const accent of ["rgb(17, 17, 17)", "rgb(198, 166, 107)"]) {
    await expect(summary).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    expect(await summary.evaluate((tab) => getComputedStyle(tab, "::after").height)).toBe("2px");
    for (const name of ["Agregar al carrito", "Ver render"]) {
      const action = panel.getByRole("button", { name, exact: true });
      await expect(action).toHaveCSS("background-color", accent);
      await expect(action).toHaveCSS("border-top-width", "1px");
      expect(await action.evaluate((button) => getComputedStyle(button, "::after").content)).toBe("none");
    }
    if (!await theme.isChecked()) await theme.click();
  }
});
