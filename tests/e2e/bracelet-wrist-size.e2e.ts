import { expect, test } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

test("updates the live summary after changing wrist size and stone material", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");

  const size = page.getByRole("combobox", { name: "Circunferencia de muñeca" });
  const summary = page.getByRole("region", { name: "Resumen de la pulsera" });
  await editorTab(page, "Resumen").click();
  await expect(summary).toContainText("Sin seleccionar");

  await editorTab(page, "Talla y diámetro").click();
  await size.selectOption("13");
  await editorTab(page, "Resumen").click();
  await expect(summary.getByText("Jade · 8 mm · 2", { exact: true })).toBeVisible();

  await editorTab(page, "Talla y diámetro").click();
  await size.selectOption("15");
  await page.getByRole("button", { name: "Cargar muestra" }).click();
  await editorTab(page, "Resumen").click();
  await expect(summary.getByText("Jade · 8 mm · 21", { exact: true })).toBeVisible();

  await editorTab(page, "Catálogo").click();
  await page.getByRole("button", { name: "Jade · 8 mm · Pieza 2", exact: true }).press("Enter");
  await editorTab(page, "Catálogo").click();
  await page.getByRole("button", { name: "Usar jaspe rojo · 8 mm" }).click();
  await editorTab(page, "Resumen").click();
  await expect(summary.getByText("Jade · 8 mm · 20", { exact: true })).toBeVisible();
  await expect(summary.getByText("Jaspe rojo · 8 mm · 1", { exact: true })).toBeVisible();
  await editorTab(page, "Resumen").click();

  await editorTab(page, "Talla y diámetro").click();
  await size.selectOption("20");
  await editorTab(page, "Resumen").click();
});

test("replaces either sample plate by keyboard without changing its stones or view", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  const size = page.getByRole("combobox", { name: "Circunferencia de muñeca" });
  const selector = page.getByRole("group", { name: "Reemplazar placa con logotipo" });
  const small = selector.getByRole("button", { name: "Usar placa chica .925" });
  const large = selector.getByRole("button", { name: "Usar placa grande .925" });
  const list = page.getByRole("region", { name: "Piezas de la pulsera", includeHidden: true });
  const rows = list.getByRole("listitem", { includeHidden: true });
  const summary = page.getByRole("region", { name: "Resumen de la pulsera" });
  const canvas = page.locator("canvas");
  const orientation = "42.000,65.000";

  await list.getByRole("button", { name: "Placa chica .925", exact: true }).press("Enter");
  await expect(small).toHaveAttribute("aria-pressed", "true");
  await expect(rows.nth(1)).toHaveText("Placa chica .925");
  await page.getByRole("button", { name: "Derecha", exact: true }).click();
  await expect(canvas).toHaveAttribute("data-camera-orientation", orientation, { timeout: 10_000 });

  for (const [wrist, diameter, active, alternate, plate, dimensions] of [
    ["15", 8, small, large, "Placa grande .925", "17 × 7 × 6"],
    ["20", 10, large, small, "Placa chica .925", "9 × 7.25 × 5.25"],
  ] as const) {
    await editorTab(page, "Talla y diámetro").click();
    await size.selectOption(wrist);
    await page.getByRole("button", { name: "Cargar muestra" }).click();
    const selected = list.getByRole("button", { name: `Jade · ${diameter} mm · Pieza 2`, exact: true });
    await editorTab(page, "Catálogo").click();
    await selected.press("Enter");
    const before = await rows.allTextContents();

    const currentPlate = list.getByRole("button", { name: wrist === "15" ? "Placa chica .925" : "Placa grande .925", exact: true });
    await currentPlate.press("Enter");
    await expect(active).toHaveAttribute("aria-pressed", "true");
    await editorTab(page, "Resumen").click();
    await editorTab(page, "Catálogo").click();
    await active.focus();
    await page.keyboard.press(wrist === "15" ? "Tab" : "Shift+Tab");
    await expect(alternate).toBeFocused();
    await page.keyboard.press("Enter");

    await expect(alternate).toBeFocused();
    await expect(alternate).toHaveAttribute("aria-pressed", "true");
    await expect(rows).toHaveText([plate, ...before.slice(1)]);
    await editorTab(page, "Catálogo").click();
    await expect(list.getByRole("button", { name: plate, exact: true })).toHaveAttribute("aria-pressed", "true");
    await editorTab(page, "Talla y diámetro").click();
    await expect(size).toHaveValue(wrist);
    await expect(canvas).toHaveAttribute("data-camera-orientation", orientation);
    await editorTab(page, "Resumen").click();
    await expect(summary).toContainText(`${plate} · ${dimensions} mm`);
  }
});
