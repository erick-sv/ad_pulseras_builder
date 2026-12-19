import { expect, test } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

test("edits only the selected Jade finish and reports it in the summary", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  await editorTab(page, "Talla y diámetro").click();
  await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption("15");
  await page.getByRole("button", { name: "Derecha", exact: true }).click();
  const canvas = page.getByRole("region", { name: "Visor 3D" }).locator("canvas");
  await expect(canvas).toHaveAttribute("data-camera-orientation", "118.000,65.000", { timeout: 15_000 });
  const distance = await canvas.getAttribute("data-camera-distance");
  expect(distance).not.toBeNull();

  await editorTab(page, "Catálogo").click();
  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  const finish = page.getByRole("combobox", { name: "Acabado de la cuenta" });
  const first = pieces.getByRole("button", { name: "Jade · 8 mm · Pieza 1", exact: true });
  const third = pieces.getByRole("button", { name: "Jade · 8 mm · Pieza 3", exact: true });
  const sequence = await pieces.getByRole("listitem").allTextContents();
  await expect(finish).toHaveCount(0);
  await first.click();
  await expect(finish).toHaveValue("standard");
  await finish.selectOption("matte");
  await expect(finish).toHaveValue("matte");
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await expect(pieces.getByRole("listitem")).toHaveText(sequence);
  await expect(canvas).toHaveAttribute("data-camera-orientation", "118.000,65.000");
  await expect(canvas).toHaveAttribute("data-camera-distance", distance!);

  await third.click();
  await expect(finish).toHaveValue("standard");
  await editorTab(page, "Resumen").click();
  const summary = page.getByRole("region", { name: "Resumen de la pulsera" });
  await expect(summary.getByText("Jade · 8 mm · Mate · 1", { exact: true })).toBeVisible();
  await expect(summary.getByText("Jade · 8 mm · 1", { exact: true })).toBeVisible();
  await expect(summary.getByText("15 cm", { exact: true })).toBeVisible();

  await editorTab(page, "Catálogo").click();
  await first.click();
  await expect(finish).toHaveValue("matte");
  await finish.selectOption("standard");
  await editorTab(page, "Resumen").click();
  await expect(summary.getByText("Jade · 8 mm · 2", { exact: true })).toBeVisible();

  await editorTab(page, "Catálogo").click();
  await page.getByRole("button", { name: "Usar jaspe rojo · 8 mm" }).click();
  await editorTab(page, "Catálogo").click();
  await third.click();
  const jasper = pieces.getByRole("button", { name: "Jaspe rojo · 8 mm · Pieza 1", exact: true });
  await jasper.click();
  await expect(jasper).toHaveAttribute("aria-pressed", "true");
  await expect(finish).toHaveCount(0);
});
