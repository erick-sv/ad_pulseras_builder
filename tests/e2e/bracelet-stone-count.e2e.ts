import { expect, test, type Locator, type Page } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

const materialNames = ["jade", "jaspe rojo", "lapislázuli", "ojo de tigre", "piedra luna", "cuarzo rosa", "ónix", "amatista", "granate"];

async function expectMaterials(menu: Locator, diameter: 8 | 10) {
  const group = menu.getByRole("group", { name: "Material para agregar" });
  await expect(group.getByRole("button")).toHaveCount(materialNames.length);
  for (const name of materialNames) {
    await expect(group.getByRole("button", { name: `Agregar ${name} · ${diameter} mm`, exact: true })).toBeVisible();
  }
}

async function expectKeyboardFocus(page: Page, target: Locator, key = "Tab") {
  await page.keyboard.press(key);
  await expect(target).toBeFocused();
  await expect(target).toHaveCSS("outline-style", "solid");
  await expect(target).toHaveCSS("outline-width", "2px");
}

test("adds and removes a stone while keeping the plate, camera and reference comparison", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  await editorTab(page, "Talla y diámetro").click();
  await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption("20");
  await page.getByRole("button", { name: "Cargar muestra" }).click();
  await editorTab(page, "Cuentas").click();
  await page.getByRole("button", { name: "Derecha", exact: true }).click();

  const menu = page.getByRole("group", { name: "Agregar o quitar cuentas" });
  const list = page.getByRole("region", { name: "Piezas de la pulsera" });
  const rows = list.getByRole("listitem");
  const summary = page.getByRole("region", { name: "Resumen de la pulsera" });
  await expectMaterials(menu, 10);
  const remove = menu.getByRole("button", { name: "Quitar cuenta seleccionada" });
  const canvas = page.locator("canvas");
  const orientation = "data-camera-orientation";
  const right = "118.000,65.000";

  await expect(canvas).toHaveAttribute(orientation, right, { timeout: 10_000 });
  await expect(remove).toBeDisabled();
  await expect(rows).toHaveCount(20);
  await page.evaluate(() => window.scrollTo(0, 0));
  const originalScene = await canvas.screenshot();

  await menu.getByRole("button", { name: "Agregar jaspe rojo · 10 mm" }).click();
  await expect(rows).toHaveCount(21);
  await expect(rows.first()).toHaveText("Placa grande");
  await expect(list.getByRole("button", { name: "Jaspe rojo · 10 mm · Pieza 21", pressed: true })).toBeVisible();
  await editorTab(page, "Resumen").click();
  await expect(summary.getByText("Jaspe rojo · 10 mm · 1", { exact: true })).toBeVisible();
  await expect(summary.getByRole("list", { name: "Comparación con la muestra" }).getByRole("listitem"))
    .toHaveText(["Cantidad de cuentas: Difiere", "Diámetro de las cuentas: Coincide", "Placa: Coincide"]);
  await expect(canvas).toHaveAttribute(orientation, right);
  await expect.poll(() => canvas.screenshot()).not.toEqual(originalScene);

  await editorTab(page, "Cuentas").click();
  await remove.click();
  await expect(rows).toHaveCount(20);
  await expect(rows.first()).toHaveText("Placa grande");
  await expect(remove).toBeDisabled();
  await editorTab(page, "Resumen").click();
  await expect(summary.getByRole("status")).toHaveText("Coincide con la muestra en cantidad, diámetro y placa.");
  await expect(canvas).toHaveAttribute(orientation, right);
  await editorTab(page, "Cuentas").click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => canvas.screenshot()).toEqual(originalScene);
});

test("shows no diameter discrepancy after removing all stones from the 20 cm sample", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  await editorTab(page, "Talla y diámetro").click();
  await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption("20");
  await page.getByRole("button", { name: "Cargar muestra" }).click();
  await editorTab(page, "Cuentas").click();

  const menu = page.getByRole("group", { name: "Agregar o quitar cuentas" });
  const list = page.getByRole("region", { name: "Piezas de la pulsera" });
  const rows = list.getByRole("listitem");
  const firstStone = list.getByRole("button", { name: "Jade · 10 mm · Pieza 2", exact: true });
  const remove = menu.getByRole("button", { name: "Quitar cuenta seleccionada" });
  await expect(rows).toHaveCount(20);

  for (let count = 19; count > 0; count--) {
    await firstStone.click();
    await remove.click();
  }

  await expect(rows).toHaveText(["Placa grande"]);
  await expect(menu.getByRole("button", { name: "Agregar jade · 10 mm" })).toBeVisible();
  const summary = page.getByRole("region", { name: "Resumen de la pulsera" });
  await editorTab(page, "Resumen").click();
  await expect(summary.getByText("Sin cuentas para comparar el diámetro.", { exact: true })).toBeVisible();
  await expect(summary.getByRole("list", { name: "Comparación con la muestra" }).getByRole("listitem"))
    .toHaveText(["Cantidad de cuentas: Difiere", "Diámetro de las cuentas: Sin cuentas para comparar", "Placa: Coincide"]);
});

test("inserts stones before and after the selection or at the end", async ({ page }) => {
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  const menu = page.getByRole("group", { name: "Agregar o quitar cuentas" });
  const position = menu.getByRole("group", { name: "Posición de la cuenta nueva" });
  const add = menu.getByRole("button", { name: "Agregar jaspe rojo · 8 mm" });
  const list = page.getByRole("region", { name: "Piezas de la pulsera" });
  const rows = list.getByRole("listitem");
  const summary = page.getByRole("region", { name: "Resumen de la pulsera" });

  await expect(position.getByRole("radio", { name: "Al final" })).toBeChecked();
  await expect(position.getByRole("radio", { name: "Antes de la seleccionada" })).toBeDisabled();
  await expect(position.getByRole("radio", { name: "Después de la seleccionada" })).toBeDisabled();

  await list.getByRole("button", { name: "Jade · 8 mm · Pieza 3", exact: true }).click();
  await position.getByRole("radio", { name: "Antes de la seleccionada" }).check();
  await add.click();
  await expect(list.getByRole("button", { name: "Jaspe rojo · 8 mm · Pieza 3", pressed: true })).toBeVisible();

  await position.getByRole("radio", { name: "Después de la seleccionada" }).check();
  await add.click();
  await expect(list.getByRole("button", { name: "Jaspe rojo · 8 mm · Pieza 4", pressed: true })).toBeVisible();

  await position.getByRole("radio", { name: "Al final" }).check();
  await add.click();
  await expect(list.getByRole("button", { name: "Jaspe rojo · 8 mm · Pieza 6", pressed: true })).toBeVisible();
  await expect(rows).toHaveCount(6);
  await expect(rows.nth(1)).toHaveText("Placa chica");
  await editorTab(page, "Resumen").click();
  await expect(summary.getByText("Jaspe rojo · 8 mm · 3", { exact: true })).toBeVisible();
  await expect(page.locator("canvas")).toHaveAttribute("data-camera-orientation", "28.000,65.000");
});

test("undoes and redoes stone edits without moving the camera", async ({ page }) => {
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  const menu = page.getByRole("group", { name: "Agregar o quitar cuentas" });
  const undo = menu.getByRole("button", { name: "Deshacer" });
  const redo = menu.getByRole("button", { name: "Rehacer" });
  const list = page.getByRole("region", { name: "Piezas de la pulsera" });
  const rows = list.getByRole("listitem");
  const selected = list.getByRole("button", { name: "Jade · 8 mm · Pieza 3", exact: true });
  const inserted = list.getByRole("button", { name: "Jaspe rojo · 8 mm · Pieza 3", pressed: true });
  const canvas = page.locator("canvas");

  await expect(undo).toBeDisabled();
  await expect(redo).toBeDisabled();
  await selected.click();
  await page.getByRole("button", { name: "Derecha", exact: true }).click();
  await expect(canvas).toHaveAttribute("data-camera-orientation", "118.000,65.000", { timeout: 10_000 });

  await menu.getByRole("group", { name: "Posición de la cuenta nueva" }).getByRole("radio", { name: "Antes de la seleccionada" }).check();
  await menu.getByRole("button", { name: "Agregar jaspe rojo · 8 mm" }).click();
  await expect(rows).toHaveCount(4);
  await menu.getByRole("button", { name: "Quitar cuenta seleccionada" }).click();
  await expect(rows).toHaveCount(3);

  await undo.click();
  await expect(rows).toHaveCount(4);
  await expect(inserted).toBeVisible();
  await undo.click();
  await expect(rows).toHaveCount(3);
  await expect(selected).toHaveAttribute("aria-pressed", "true");
  await expect(undo).toBeDisabled();

  await redo.click();
  await expect(rows).toHaveCount(4);
  await expect(inserted).toBeVisible();
  await redo.click();
  await expect(rows).toHaveCount(3);
  await expect(redo).toBeDisabled();
  await expect(menu.getByRole("button", { name: "Quitar cuenta seleccionada" })).toBeDisabled();
  await expect(rows.nth(1)).toHaveText("Placa chica");
  await expect(canvas).toHaveAttribute("data-camera-orientation", "118.000,65.000");
});

test("keeps the stone menu readable and operable on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  await editorTab(page, "Cuentas").click();

  const menu = page.getByRole("group", { name: "Agregar o quitar cuentas" });
  const position = menu.getByRole("group", { name: "Posición de la cuenta nueva" });
  const materials = menu.getByRole("group", { name: "Material para agregar" });
  const end = position.getByRole("radio", { name: "Al final" });
  const before = position.getByRole("radio", { name: "Antes de la seleccionada" });
  const choices = materialNames.map((name) => materials.getByRole("button", {
    name: `Agregar ${name} · 8 mm`, exact: true,
  }));
  const remove = menu.getByRole("button", { name: "Quitar cuenta seleccionada" });
  const history = menu.getByRole("group", { name: "Historial del menú de cuentas" });
  const undo = history.getByRole("button", { name: "Deshacer" });
  const redo = history.getByRole("button", { name: "Rehacer" });

  await expect(menu).toContainText("Ninguna");
  await expectMaterials(menu, 8);
  await expect(remove).toBeDisabled();
  await expect(undo).toBeDisabled();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

  await expectKeyboardFocus(page, end);
  for (const choice of choices) await expectKeyboardFocus(page, choice);
  for (const choice of choices.slice(2, -1).reverse()) {
    await expectKeyboardFocus(page, choice, "Shift+Tab");
  }

  await page.keyboard.press("Enter");
  await expect(menu).toContainText("Pieza 4 · Lapislázuli");
  await expect(remove).toBeEnabled();

  for (const choice of choices.slice(0, 2).reverse()) {
    await expectKeyboardFocus(page, choice, "Shift+Tab");
  }
  await expectKeyboardFocus(page, end, "Shift+Tab");
  await expectKeyboardFocus(page, before, "ArrowDown");
  await expect(before).toBeChecked();

  for (const choice of choices) await expectKeyboardFocus(page, choice);
  await expectKeyboardFocus(page, remove);
  await page.keyboard.press("Enter");
  await expect(menu).toContainText("Ninguna");
  await expect(remove).toBeDisabled();

  await expect(undo).toBeFocused();
  await expect(undo).toHaveCSS("outline-style", "solid");
  await expect(undo).toHaveCSS("outline-width", "2px");
  await expectKeyboardFocus(page, choices[choices.length - 1], "Shift+Tab");
  await expectKeyboardFocus(page, undo);
  await page.keyboard.press("Enter");
  await expect(menu).toContainText("Pieza 4 · Lapislázuli");

  await expectKeyboardFocus(page, redo);
  await page.keyboard.press("Space");
  await expect(menu).toContainText("Ninguna");
  await expect(remove).toBeDisabled();
});

for (const width of [320, 390, 767]) {
  test(`fits the loaded sample editor and keeps stone controls usable at ${width}px`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
    for (const size of ["15", "20"]) {
      await editorTab(page, "Talla y diámetro").click();
      await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption(size);
      await page.getByRole("button", { name: "Cargar muestra" }).click();
      await editorTab(page, "Cuentas").click();
      const menu = page.getByRole("group", { name: "Agregar o quitar cuentas" });
      const materials = menu.getByRole("group", { name: "Material para agregar" });
      const firstThree = await materials.getByRole("button").all();
      const [first, second, third] = await Promise.all(firstThree.slice(0, 3).map((button) => button.boundingBox()));
      expect(first!.y).toBe(second!.y);
      expect(third!.y).toBeGreaterThan(first!.y);

      const targets = await menu.locator("button, label").all();
      const list = page.getByRole("region", { name: "Piezas de la pulsera" });
      const stone = list.getByRole("button", { name: /Jade.*Pieza 2$/, exact: true });
      const move = list.getByRole("button", { name: "Mover cuenta de la pieza 2", exact: true });
      for (const target of [...targets, stone, move]) {
        const box = await target.boundingBox();
        expect(box!.width).toBeGreaterThanOrEqual(44);
        expect(box!.height).toBeGreaterThanOrEqual(44);
      }
      await stone.press("Enter");
      await expect(stone).toHaveAttribute("aria-pressed", "true");
      await expect(stone).toHaveCSS("border-top-color", "rgb(198, 166, 107)");
      await expect(stone).toHaveCSS("outline-color", "rgb(245, 245, 245)");
      await expect(stone).toHaveCSS("outline-width", "2px");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  });
}
