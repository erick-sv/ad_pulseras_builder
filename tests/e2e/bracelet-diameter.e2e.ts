import { expect, test } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

test("changes and cancels a diameter by keyboard while retaining the bracelet view", async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  const size = page.getByRole("combobox", { name: "Circunferencia de muñeca" });
  await editorTab(page, "Talla y diámetro").click();
  await size.selectOption("15");
  await page.getByRole("button", { name: "Cargar muestra" }).click();

  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  const summary = page.getByRole("region", { name: "Resumen de la pulsera" });
  const stoneAtTwo = (diameter: number) => pieces.getByRole("button", {
    name: `Jade · ${diameter} mm · Pieza 2`, exact: true,
  });
  await editorTab(page, "Cuentas").click();
  await stoneAtTwo(8).click();
  await page.getByRole("button", { name: "Derecha", exact: true }).click();
  const canvas = page.locator("canvas");
  const orientation = "118.000,65.000";
  await expect(canvas).toHaveAttribute("data-camera-orientation", orientation, { timeout: 10_000 });
  await editorTab(page, "Resumen").click();
  await expect(summary).toContainText("Coincide con la muestra");
  await expect(summary).toContainText("Ajuste de fabricación pendiente de verificación.");

  const trigger = page.getByRole("button", { name: "Cambiar diámetro", exact: true });
  const dialog = page.getByRole("dialog", { name: "Cambiar diámetro de las cuentas" });
  const eight = dialog.getByRole("radio", { name: "8 mm" });
  const ten = dialog.getByRole("radio", { name: "10 mm" });
  const cancel = dialog.getByRole("button", { name: "Cancelar" });
  const confirm = dialog.getByRole("button", { name: "Confirmar diámetro" });

  async function expectTouchTarget(target: typeof trigger) {
    await expect(target).toBeVisible();
    const bounds = await target.boundingBox();
    expect(bounds?.width).toBeGreaterThanOrEqual(44);
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
  }

  await editorTab(page, "Talla y diámetro").click();
  await expectTouchTarget(trigger);
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(eight).toBeFocused();
  await expectTouchTarget(dialog.getByText("8 mm", { exact: true }));
  await expectTouchTarget(dialog.getByText("10 mm", { exact: true }));
  await expectTouchTarget(cancel);
  await expectTouchTarget(confirm);
  await page.keyboard.press("ArrowDown");
  await expect(ten).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(cancel).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await editorTab(page, "Cuentas").click();
  await expect(stoneAtTwo(8)).toHaveAttribute("aria-pressed", "true");

  await editorTab(page, "Talla y diámetro").click();
  await trigger.press("Enter");
  await expect(eight).toBeChecked();
  await expect(eight).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(ten).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(cancel).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(confirm).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await editorTab(page, "Cuentas").click();
  await expect(stoneAtTwo(10)).toHaveAttribute("aria-pressed", "true");
  await editorTab(page, "Talla y diámetro").click();
  await expect(size).toHaveValue("15");
  await expect(canvas).toHaveAttribute("data-camera-orientation", orientation);
  await editorTab(page, "Resumen").click();
  await expect(summary).toContainText("Jade · 10 mm · 21");
  await expect(summary).toContainText("La composición difiere de la muestra de 15 cm.");
  await expect(summary).toContainText("Ajuste de fabricación pendiente de verificación.");
  await editorTab(page, "Catálogo").click();
  await expect(page.getByRole("button", { name: "Usar jade · 10 mm" }))
    .toHaveAttribute("aria-pressed", "true");
});
