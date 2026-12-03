import { expect, test } from "@playwright/test";

test("lays out the viewer and editing panels for desktop, tablet and mobile", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  const viewer = page.getByRole("region", { name: "Visor 3D" });
  const catalog = page.getByRole("group", { name: "Catálogo de demostración" });
  const settings = page.getByRole("region", { name: "Configuración de la pulsera" });

  async function bounds() {
    const [view, materials, editing] = await Promise.all([
      viewer.boundingBox(), catalog.boundingBox(), settings.boundingBox(),
    ]);
    if (!view || !materials || !editing) throw new Error("A builder panel is hidden");
    return { view, materials, editing };
  }

  await expect.poll(async () => {
    const { view, materials, editing } = await bounds();
    return materials.x + materials.width <= view.x && view.x + view.width <= editing.x;
  }).toBe(true);

  await page.setViewportSize({ width: 900, height: 900 });
  await expect.poll(async () => {
    const { view, materials, editing } = await bounds();
    return view.y + view.height <= Math.min(materials.y, editing.y)
      && materials.x + materials.width <= editing.x;
  }).toBe(true);

  await page.setViewportSize({ width: 390, height: 844 });
  const panels = page.getByRole("group", { name: "Paneles de edición" });
  await expect(panels.getByRole("button", { name: "Catálogo", pressed: true })).toBeVisible();
  await expect(catalog).toBeVisible();
  await expect(settings).toBeHidden();
  await expect.poll(async () => {
    const view = await viewer.boundingBox();
    const tabs = await panels.boundingBox();
    const materials = await catalog.boundingBox();
    return !!view && !!tabs && !!materials
      && view.y + view.height <= tabs.y && tabs.y + tabs.height <= materials.y;
  }).toBe(true);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

  await panels.getByRole("button", { name: "Configuración" }).click();
  await expect(catalog).toBeHidden();
  await expect(settings).toBeVisible();
  await settings.getByRole("button", { name: "Verde bosque · 8 mm · Pieza 3" }).click();

  await panels.getByRole("button", { name: "Catálogo" }).click();
  await catalog.getByRole("button", { name: "Usar terracota · 8 mm" }).click();
  await expect(catalog.getByRole("button", { name: "Usar terracota · 8 mm", pressed: true })).toBeVisible();

  await panels.getByRole("button", { name: "Configuración" }).click();
  await expect(settings.getByRole("button", { name: "Terracota · 8 mm · Pieza 3", pressed: true })).toBeVisible();
});

test("switches panel visibility at the tablet breakpoint without a fractional gap", async ({ page }) => {
  await page.setViewportSize({ width: 767, height: 844 });
  await page.goto("/");

  const panels = page.getByRole("group", { name: "Paneles de edición" });
  const catalog = page.locator("#builder-catalog");
  const settings = page.locator("#builder-settings");

  await expect(panels).toBeVisible();
  await expect(catalog).toBeVisible();
  await expect(settings).toBeHidden();

  // The browser viewport API uses integers. Check that hiding is unconditional
  // so widths between 767 and 768 CSS pixels receive the same mobile behavior.
  const hidesInactivePanelByDefault = (id: string) => page.evaluate((id) => {
    const panel = document.getElementById(id);
    return Array.from(document.styleSheets).some((sheet) =>
      Array.from(sheet.cssRules).some((rule) =>
        rule instanceof CSSStyleRule &&
        rule.style.display === "none" &&
        panel?.matches(rule.selectorText),
      ),
    );
  }, id);

  expect(await hidesInactivePanelByDefault("builder-settings")).toBe(true);
  await panels.getByRole("button", { name: "Configuración" }).click();
  await expect(settings).toBeVisible();
  await expect(catalog).toBeHidden();
  expect(await hidesInactivePanelByDefault("builder-catalog")).toBe(true);

  await page.setViewportSize({ width: 768, height: 844 });
  await expect(panels).toBeHidden();
  await expect(catalog).toBeVisible();
  await expect(settings).toBeVisible();
});
