import { expect, test, type Locator, type Page } from "@playwright/test";
import { MathUtils, PerspectiveCamera, Vector3 } from "three";

async function stonePosition(canvas: Locator, index: number, azimuth: number) {
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("The demo canvas is not visible");

  const camera = new PerspectiveCamera(48, bounds.width / bounds.height);
  camera.position.setFromSphericalCoords(7.5, MathUtils.degToRad(65), MathUtils.degToRad(azimuth));
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();

  // The demo arranges three pieces clockwise from the top of the ring.
  const angle = Math.PI / 2 - (2 * Math.PI * index) / 3;
  const point = new Vector3(2.1 * Math.cos(angle), 2.1 * Math.sin(angle), 0).project(camera);

  return {
    x: (point.x + 1) * bounds.width / 2,
    y: (1 - point.y) * bounds.height / 2,
  };
}

async function isStoneHighlighted(page: Page, canvas: Locator, index: number, azimuth: number) {
  const { x, y } = await stonePosition(canvas, index, azimuth);
  const screenshot = await canvas.screenshot({ scale: "css" });

  return page.evaluate(async ({ png, x, y }) => {
    const image = new Image();
    image.src = "data:image/png;base64," + png;
    await image.decode();

    const sample = document.createElement("canvas");
    sample.width = sample.height = 5;
    const context = sample.getContext("2d");
    if (!context) throw new Error("Cannot sample the rendered stone");
    context.drawImage(image, Math.round(x) - 2, Math.round(y) - 2, 5, 5, 0, 0, 5, 5);

    const { data } = context.getImageData(0, 0, 5, 5);
    let goldPixels = 0;
    for (let offset = 0; offset < data.length; offset += 4) {
      if (data[offset] > data[offset + 1] + 10 && data[offset + 1] > data[offset + 2] + 10) {
        goldPixels++;
      }
    }
    return goldPixels > 12;
  }, { png: screenshot.toString("base64"), x, y });
}

test("syncs the highlighted stone with the list and retains it after edits", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");

  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  const first = pieces.getByRole("button", { name: /Pieza 1/ });
  const third = pieces.getByRole("button", { name: /Pieza 3/ });
  const canvas = page.locator("canvas");
  const orientation = "data-camera-orientation";

  await expect(canvas).toHaveAttribute(orientation, "28.000,65.000");
  await expect(first).toHaveAttribute("aria-pressed", "false");
  await expect(third).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => isStoneHighlighted(page, canvas, 0, 28)).toBe(false);
  await expect.poll(() => isStoneHighlighted(page, canvas, 2, 28)).toBe(false);

  await canvas.click({ position: await stonePosition(canvas, 0, 28) });
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => isStoneHighlighted(page, canvas, 0, 28)).toBe(true);

  await first.focus();
  await page.keyboard.press("Tab");
  await expect(third).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(third).toHaveAttribute("aria-pressed", "true");
  await expect(first).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => isStoneHighlighted(page, canvas, 2, 28)).toBe(true);
  await expect.poll(() => isStoneHighlighted(page, canvas, 0, 28)).toBe(false);

  await page.getByRole("button", { name: "Derecha", exact: true }).click();
  await expect(canvas).toHaveAttribute(orientation, "118.000,65.000", { timeout: 10_000 });
  await expect(third).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => isStoneHighlighted(page, canvas, 2, 118)).toBe(true);

  await page.getByRole("button", { name: "Usar placa con logotipo b" }).click();
  await expect(pieces.getByRole("listitem").nth(1)).toHaveText("Placa con logotipo B");
  await expect(third).toHaveAttribute("aria-pressed", "true");
  await expect(first).toHaveAttribute("aria-pressed", "false");
  await expect(canvas).toHaveAttribute(orientation, "118.000,65.000");
  await expect.poll(() => isStoneHighlighted(page, canvas, 2, 118)).toBe(true);
});
