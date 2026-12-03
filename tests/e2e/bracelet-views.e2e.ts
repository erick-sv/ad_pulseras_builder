import { expect, test, type Locator } from "@playwright/test";

async function settledImage(canvas: Locator) {
  let previous: Buffer | undefined;
  let repeats = 0;

  await expect.poll(async () => {
    const current = await canvas.screenshot();
    repeats = previous?.equals(current) ? repeats + 1 : 0;
    previous = current;
    return repeats;
  }, { intervals: [350], timeout: 8_000 }).toBeGreaterThanOrEqual(3);

  return previous;
}

test("exposes six views and preserves the selected camera during plate replacement", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");

  const views = page.getByRole("group", { name: "Ángulos de la pulsera" });
  const labels = ["Frente", "Atrás", "Izquierda", "Derecha", "Arriba", "Abajo"];
  await expect(views.getByRole("button")).toHaveText(labels);
  await expect(views.getByRole("button", { name: "Frente", pressed: true })).toBeVisible();

  const canvas = page.locator("canvas");
  await expect(canvas).toBeVisible();
  const frontImage = await settledImage(canvas);

  for (const name of ["Atrás", "Izquierda", "Arriba", "Abajo", "Derecha"]) {
    await views.getByRole("button", { name, exact: true }).click();
    await expect(views.getByRole("button", { pressed: true })).toHaveCount(1);
    await expect(views.getByRole("button", { name, pressed: true })).toBeVisible();
  }

  const rightImage = await settledImage(canvas);
  expect(rightImage).not.toEqual(frontImage);
  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" }).getByRole("listitem");
  await page.getByRole("button", { name: "Usar placa con logotipo b" }).click();
  await expect(pieces.nth(1)).toHaveText("Placa con logotipo B");
  await expect(views.getByRole("button", { name: "Derecha", pressed: true })).toBeVisible();
  await expect.poll(() => canvas.screenshot()).not.toEqual(rightImage);

  await page.getByRole("button", { name: "Usar placa con logotipo a" }).click();
  await expect(pieces.nth(1)).toHaveText("Placa con logotipo A");
  await expect(pieces).toHaveCount(3);
  await expect(views.getByRole("button", { name: "Derecha", pressed: true })).toBeVisible();
  await expect.poll(() => canvas.screenshot()).toEqual(rightImage);
});
