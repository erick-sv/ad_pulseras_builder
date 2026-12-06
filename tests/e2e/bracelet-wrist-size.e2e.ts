import { expect, test } from "@playwright/test";

test("registers a wrist size without changing the selected piece or camera", async ({ page }) => {
  await page.goto("/");

  const select = page.getByRole("combobox", { name: "Circunferencia de muñeca" });
  await expect(select).toHaveValue("");
  await expect(select.getByRole("option")).toHaveText([
    "Selecciona una medida", "13 cm", "14 cm", "15 cm", "16 cm", "17 cm", "18 cm", "19 cm", "20 cm", "21 cm", "22 cm",
  ]);

  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  const stone = pieces.getByRole("button", { name: "Verde bosque · 8 mm · Pieza 3" });
  await stone.click();
  await page.getByRole("button", { name: "Derecha", exact: true }).click();
  const canvas = page.locator("canvas");
  await expect(canvas).toHaveAttribute("data-camera-orientation", "118.000,65.000", { timeout: 10_000 });
  const before = await pieces.getByRole("listitem").allTextContents();

  const sizing = page.getByRole("region", { name: "Talla de muñeca" });
  const reference = sizing.getByRole("status");

  await select.selectOption("15");
  await expect(reference).toHaveText("Muestra física: 21 cuentas de 8 mm y una placa chica.");

  await select.selectOption("20");
  await expect(reference).toHaveText("Muestra física: 19 cuentas de 10 mm y una placa grande.");

  await select.selectOption("13");
  await expect(select).toHaveValue("13");
  await expect(reference).toHaveText("Sin muestra física registrada para esta talla.");
  await expect(select).toHaveAccessibleDescription("Ajuste de fabricación pendiente de verificación.");
  await expect(stone).toHaveAttribute("aria-pressed", "true");
  await expect(pieces.getByRole("listitem")).toHaveText(before);
  await expect(canvas).toHaveAttribute("data-camera-orientation", "118.000,65.000");
});

test("loads the measured samples with the right pieces and preserves the camera", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");

  const size = page.getByRole("combobox", { name: "Circunferencia de muñeca" });
  const load = page.getByRole("button", { name: "Cargar muestra" });
  const list = page.getByRole("region", { name: "Piezas de la pulsera" });
  const rows = list.getByRole("listitem");
  const canvas = page.locator("canvas");

  await expect(load).toBeHidden();
  await page.getByRole("button", { name: "Derecha", exact: true }).click();
  await expect(canvas).toHaveAttribute("data-camera-orientation", "118.000,65.000", { timeout: 10_000 });

  await size.selectOption("15");
  await expect(rows).toHaveCount(3);
  await load.click();
  await expect(rows).toHaveCount(22);
  await expect(rows.first()).toHaveText("Placa chica");
  await expect(list.getByRole("button", { name: /Verde bosque · 8 mm · Pieza/ })).toHaveCount(21);

  await size.selectOption("20");
  await expect(rows).toHaveCount(22);
  await load.click();
  await expect(rows).toHaveCount(20);
  await expect(rows.first()).toHaveText("Placa grande");
  await expect(list.getByRole("button", { name: /Verde bosque · 10 mm · Pieza/ })).toHaveCount(19);
  await expect(canvas).toHaveAttribute("data-camera-orientation", "118.000,65.000");

  await list.getByRole("button", { name: "Verde bosque · 10 mm · Pieza 2", exact: true }).click();
  await page.getByRole("button", { name: "Usar terracota · 10 mm" }).click();
  await expect(list.getByRole("button", { name: "Terracota · 10 mm · Pieza 2", exact: true, pressed: true })).toBeVisible();
  await expect(list.getByRole("button", { name: /Verde bosque · 10 mm · Pieza/ })).toHaveCount(18);
  await expect(rows.first()).toHaveText("Placa grande");

  await size.selectOption("13");
  await expect(load).toBeHidden();
  await expect(rows).toHaveCount(20);
});

test("updates the live summary and compares the selected wrist sample", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");

  const size = page.getByRole("combobox", { name: "Circunferencia de muñeca" });
  const summary = page.getByRole("region", { name: "Resumen de la pulsera" });
  await expect(summary).toContainText("Sin seleccionar");
  await expect(summary.getByText("Verde bosque · 8 mm · 2", { exact: true })).toBeVisible();

  await size.selectOption("15");
  await page.getByRole("button", { name: "Cargar muestra" }).click();
  await expect(summary.getByRole("status")).toHaveText("Coincide con la muestra en cantidad, diámetro y placa.");
  await expect(summary.getByText("Ajuste de fabricación pendiente de verificación.", { exact: true })).toBeVisible();
  await expect(summary.getByText("Verde bosque · 8 mm · 21", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Verde bosque · 8 mm · Pieza 2", exact: true }).click();
  await page.getByRole("button", { name: "Usar terracota · 8 mm" }).click();
  await expect(summary.getByText("Verde bosque · 8 mm · 20", { exact: true })).toBeVisible();
  await expect(summary.getByText("Terracota · 8 mm · 1", { exact: true })).toBeVisible();
  await expect(summary.getByRole("status")).toHaveText("Coincide con la muestra en cantidad, diámetro y placa.");

  await size.selectOption("20");
  await expect(summary.getByRole("status")).toHaveText("La composición difiere de la muestra de 20 cm.");
  await expect(summary.getByRole("list", { name: "Diferencias con la muestra" }).getByRole("listitem"))
    .toHaveText(["Cantidad de cuentas", "Diámetro de las cuentas", "Placa"]);
  await expect(summary).toContainText("Ajuste de fabricación pendiente de verificación.");
});
