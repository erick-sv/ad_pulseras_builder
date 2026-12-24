import { expect, test } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

const views = [
  ["Frente", "16.000,65.000"],
  ["Atrás", "-164.000,65.000"],
  ["Izquierda", "-42.000,65.000"],
  ["Derecha", "42.000,65.000"],
  ["Arriba", "12.000,38.000"],
  ["Abajo", "12.000,142.000"],
] as const;

test("moves the camera for all six buttons and preserves it during plate replacement", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");

  const controls = page.getByRole("group", { name: "Ángulos de la pulsera" });
  const canvas = page.locator("canvas");
  const orientationAttribute = "data-camera-orientation";

  await expect(controls.getByRole("button")).toHaveText(views.map(([name]) => name));
  await expect(controls.getByRole("button", { name: "Frente", pressed: true })).toBeVisible();
  await expect(canvas).toHaveAttribute(orientationAttribute, views[0][1], { timeout: 15_000 });

  // Return to Frente from Atrás, so the initial preset is tested as a button too.
  for (const preset of [views[1], views[0], views[2], views[4], views[5], views[3]]) {
    const [name, expected] = preset;
    const before = await canvas.getAttribute(orientationAttribute);
    expect(before).not.toBe(expected);

    await controls.getByRole("button", { name, exact: true }).click();
    await expect(controls.getByRole("button", { pressed: true })).toHaveCount(1);
    await expect(controls.getByRole("button", { name, pressed: true })).toBeVisible();
    await expect(canvas).toHaveAttribute(orientationAttribute, expected, { timeout: 10_000 });
  }

  await canvas.evaluate((element, attribute) => {
    element.setAttribute("data-camera-moved", "false");
    new MutationObserver(() => {
      element.setAttribute("data-camera-moved", "true");
    }).observe(element, { attributes: true, attributeFilter: [attribute] });
  }, orientationAttribute);

  const rightOrientation = views[3][1];
  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" }).getByRole("listitem");

  await page.getByRole("button", { name: "Placa chica .925", exact: true }).press("Enter");
  const rightImage = await canvas.screenshot();
  await page.getByRole("button", { name: "Usar placa grande .925" }).click();
  await editorTab(page, "Catálogo").click();
  await expect(pieces.nth(1)).toHaveText("Placa grande .925");
  await expect.poll(() => canvas.screenshot()).not.toEqual(rightImage);
  await expect(canvas).toHaveAttribute(orientationAttribute, rightOrientation);
  await expect(canvas).toHaveAttribute("data-camera-moved", "false");
  await expect(controls.getByRole("button", { name: "Derecha", pressed: true })).toBeVisible();

  await page.getByRole("button", { name: "Usar placa chica .925" }).click();
  await editorTab(page, "Catálogo").click();
  await expect(pieces.nth(1)).toHaveText("Placa chica .925");
  await expect(pieces).toHaveCount(3);
  await expect.poll(() => canvas.screenshot()).toEqual(rightImage);
  await expect(canvas).toHaveAttribute(orientationAttribute, rightOrientation);
  await expect(canvas).toHaveAttribute("data-camera-moved", "false");
  await expect(controls.getByRole("button", { name: "Derecha", pressed: true })).toBeVisible();
});
