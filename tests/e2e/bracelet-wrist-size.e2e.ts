import { expect, test } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

test("registers a wrist size without changing the selected piece or camera", async ({ page }) => {
  await page.goto("/");

  const select = page.getByRole("combobox", { name: "Circunferencia de muñeca" });
  await editorTab(page, "Talla y diámetro").click();
  await expect(select).toHaveValue("");
  await expect(select.getByRole("option")).toHaveText([
    "Selecciona una medida", "13 cm", "14 cm", "15 cm", "16 cm", "17 cm", "18 cm", "19 cm", "20 cm", "21 cm", "22 cm",
  ]);

  const pieces = page.getByRole("region", { name: "Piezas de la pulsera", includeHidden: true });
  const stone = pieces.getByRole("button", { name: "Jade · 8 mm · Pieza 3" });
  await editorTab(page, "Cuentas").click();
  await stone.click();
  await page.getByRole("button", { name: "Derecha", exact: true }).click();
  const canvas = page.locator("canvas");
  await expect(canvas).toHaveAttribute("data-camera-orientation", "118.000,65.000", { timeout: 10_000 });
  const before = await pieces.getByRole("listitem", { includeHidden: true }).allTextContents();

  const sizing = page.getByRole("region", { name: "Talla de muñeca" });
  const reference = sizing.getByRole("status");

  await editorTab(page, "Talla y diámetro").click();
  await select.selectOption("15");
  await expect(reference).toHaveText("Muestra física: 21 cuentas de 8 mm y una placa chica.");

  await select.selectOption("20");
  await expect(reference).toHaveText("Muestra física: 19 cuentas de 10 mm y una placa grande.");

  await select.selectOption("13");
  await expect(select).toHaveValue("13");
  await expect(reference).toHaveText("Sin muestra física registrada para esta talla.");
  await expect(select).toHaveAccessibleDescription("Ajuste de fabricación pendiente de verificación.");
  await editorTab(page, "Cuentas").click();
  await expect(stone).toHaveAttribute("aria-pressed", "true");
  await expect(pieces.getByRole("listitem", { includeHidden: true })).toHaveText(before);
  await expect(canvas).toHaveAttribute("data-camera-orientation", "118.000,65.000");
});

test("loads the measured samples with the right pieces and preserves the camera", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");

  const size = page.getByRole("combobox", { name: "Circunferencia de muñeca" });
  const load = page.getByRole("button", { name: "Cargar muestra" });
  const list = page.getByRole("region", { name: "Piezas de la pulsera", includeHidden: true });
  const rows = list.getByRole("listitem", { includeHidden: true });
  const canvas = page.locator("canvas");

  await editorTab(page, "Talla y diámetro").click();
  await expect(load).toBeHidden();
  await page.getByRole("button", { name: "Derecha", exact: true }).click();
  await expect(canvas).toHaveAttribute("data-camera-orientation", "118.000,65.000", { timeout: 10_000 });

  await editorTab(page, "Talla y diámetro").click();
  await size.selectOption("15");
  await expect(rows).toHaveCount(3);
  await load.click();
  await expect(rows).toHaveCount(22);
  await expect(rows.first()).toHaveText("Placa chica");
  await expect(list.getByRole("button", { includeHidden: true, name: /Jade · 8 mm · Pieza/ })).toHaveCount(21);

  await editorTab(page, "Talla y diámetro").click();
  await size.selectOption("20");
  await expect(rows).toHaveCount(22);
  await load.click();
  await expect(rows).toHaveCount(20);
  await expect(rows.first()).toHaveText("Placa grande");
  await expect(list.getByRole("button", { includeHidden: true, name: /Jade · 10 mm · Pieza/ })).toHaveCount(19);
  await expect(canvas).toHaveAttribute("data-camera-orientation", "118.000,65.000");

  await editorTab(page, "Cuentas").click();
  await list.getByRole("button", { name: "Jade · 10 mm · Pieza 2", exact: true }).click();
  await editorTab(page, "Catálogo").click();
  await page.getByRole("button", { name: "Usar jaspe rojo · 10 mm" }).click();
  await editorTab(page, "Cuentas").click();
  await expect(list.getByRole("button", { name: "Jaspe rojo · 10 mm · Pieza 2", exact: true, pressed: true })).toBeVisible();
  await expect(list.getByRole("button", { includeHidden: true, name: /Jade · 10 mm · Pieza/ })).toHaveCount(18);
  await expect(rows.first()).toHaveText("Placa grande");

  await editorTab(page, "Talla y diámetro").click();
  await size.selectOption("13");
  await editorTab(page, "Talla y diámetro").click();
  await expect(load).toBeHidden();
  await expect(rows).toHaveCount(20);
});

test("updates the live summary and compares the selected wrist sample", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");

  const size = page.getByRole("combobox", { name: "Circunferencia de muñeca" });
  const summary = page.getByRole("region", { name: "Resumen de la pulsera" });
  await editorTab(page, "Resumen").click();
  await expect(summary).toContainText("Sin seleccionar");
  await expect(summary.getByRole("status")).toHaveText("Elige una talla para consultar su muestra.");
  await expect(summary).toContainText("Hay exactamente una placa.");
  await expect(summary).toContainText("Todas las cuentas usan un único diámetro permitido.");

  await editorTab(page, "Talla y diámetro").click();
  await size.selectOption("13");
  await editorTab(page, "Resumen").click();
  await expect(summary.getByRole("status")).toHaveText("No hay una muestra registrada para 13 cm.");
  await expect(summary).toContainText("Ajuste de fabricación pendiente de verificación.");
  await expect(summary.getByText("Jade · 8 mm · 2", { exact: true })).toBeVisible();

  await editorTab(page, "Talla y diámetro").click();
  await size.selectOption("15");
  await page.getByRole("button", { name: "Cargar muestra" }).click();
  await editorTab(page, "Resumen").click();
  await expect(summary.getByRole("status")).toHaveText("Coincide con la muestra en cantidad, diámetro y placa.");
  await expect(summary.getByText("Coincide en medidas con una muestra que resultó cómoda al probarla", { exact: true })).toBeVisible();
  await expect(summary.getByText("Jade · 8 mm · 21", { exact: true })).toBeVisible();

  await editorTab(page, "Cuentas").click();
  await page.getByRole("button", { name: "Jade · 8 mm · Pieza 2", exact: true }).click();
  await editorTab(page, "Catálogo").click();
  await page.getByRole("button", { name: "Usar jaspe rojo · 8 mm" }).click();
  await editorTab(page, "Resumen").click();
  await expect(summary.getByText("Jade · 8 mm · 20", { exact: true })).toBeVisible();
  await expect(summary.getByText("Jaspe rojo · 8 mm · 1", { exact: true })).toBeVisible();
  await editorTab(page, "Resumen").click();
  await expect(summary.getByRole("status")).toHaveText("Coincide con la muestra en cantidad, diámetro y placa.");

  await editorTab(page, "Talla y diámetro").click();
  await size.selectOption("20");
  await editorTab(page, "Resumen").click();
  await expect(summary.getByRole("status")).toHaveText("La composición difiere de la muestra de 20 cm.");
  await expect(summary.getByRole("list", { name: "Comparación con la muestra" }).getByRole("listitem", { includeHidden: true }))
    .toHaveText(["Cantidad de cuentas: Difiere", "Diámetro de las cuentas: Difiere", "Placa: Difiere"]);
  await expect(summary).toContainText("Ajuste de fabricación pendiente de verificación.");
});

test("replaces either sample plate by keyboard without changing its stones or view", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");
  const size = page.getByRole("combobox", { name: "Circunferencia de muñeca" });
  const selector = page.getByRole("group", { name: "Reemplazar placa con logotipo" });
  const small = selector.getByRole("button", { name: "Usar placa chica" });
  const large = selector.getByRole("button", { name: "Usar placa grande" });
  const list = page.getByRole("region", { name: "Piezas de la pulsera", includeHidden: true });
  const rows = list.getByRole("listitem", { includeHidden: true });
  const summary = page.getByRole("region", { name: "Resumen de la pulsera" });
  const notice = summary.getByText("Ajuste de fabricación pendiente de verificación.", { exact: true });
  const matchedComfort = summary.getByText("Coincide en medidas con una muestra que resultó cómoda al probarla", { exact: true });
  const canvas = page.locator("canvas");
  const orientation = "118.000,65.000";

  await editorTab(page, "Placa").click();
  await expect(small).toHaveAttribute("aria-pressed", "true");
  await expect(rows.nth(1)).toHaveText("Placa chica");
  await page.getByRole("button", { name: "Derecha", exact: true }).click();
  await expect(canvas).toHaveAttribute("data-camera-orientation", orientation, { timeout: 10_000 });

  for (const [wrist, diameter, active, alternate, plate, dimensions] of [
    ["15", 8, small, large, "Placa grande", "17 × 7 × 6"],
    ["20", 10, large, small, "Placa chica", "9 × 7.25 × 5.25"],
  ] as const) {
    await editorTab(page, "Talla y diámetro").click();
    await size.selectOption(wrist);
    await page.getByRole("button", { name: "Cargar muestra" }).click();
    const selected = list.getByRole("button", { name: `Jade · ${diameter} mm · Pieza 2`, exact: true });
    await editorTab(page, "Cuentas").click();
    await selected.click();
    const before = await rows.allTextContents();

    await editorTab(page, "Placa").click();
    await expect(active).toHaveAttribute("aria-pressed", "true");
    await editorTab(page, "Resumen").click();
    await expect(summary.getByRole("status")).toContainText("Coincide con la muestra");
    await expect(matchedComfort).toBeVisible();
    await expect(notice).toHaveCount(0);
    await editorTab(page, "Placa").click();
    await active.focus();
    await page.keyboard.press(wrist === "15" ? "Tab" : "Shift+Tab");
    await expect(alternate).toBeFocused();
    await page.keyboard.press("Enter");

    await expect(alternate).toBeFocused();
    await expect(alternate).toHaveAttribute("aria-pressed", "true");
    await expect(rows).toHaveText([plate, ...before.slice(1)]);
    await editorTab(page, "Cuentas").click();
    await expect(selected).toHaveAttribute("aria-pressed", "true");
    await editorTab(page, "Talla y diámetro").click();
    await expect(size).toHaveValue(wrist);
    await expect(canvas).toHaveAttribute("data-camera-orientation", orientation);
    await editorTab(page, "Resumen").click();
    await expect(summary).toContainText(`${plate} · ${dimensions} mm`);
    await expect(summary.getByRole("list", { name: "Comparación con la muestra" }).getByRole("listitem"))
      .toHaveText(["Cantidad de cuentas: Coincide", "Diámetro de las cuentas: Coincide", "Placa: Difiere"]);
    await expect(notice).toBeVisible();
    await expect(matchedComfort).toHaveCount(0);
  }
});
