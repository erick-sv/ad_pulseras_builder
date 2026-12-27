import { expect, test, type Locator, type Page } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";
import { stoneProjection } from "./fixtures/stone-projection";

async function sampleStone(page: Page, canvas: Locator, index: number, azimuth: number) {
  const { x, y, radius } = await stoneProjection(canvas, index, azimuth);
  const screenshot = await canvas.screenshot({ scale: "css" });

  return page.evaluate(async ({ png, x, y, radius }) => {
    const image = new Image();
    image.src = "data:image/png;base64," + png;
    await image.decode();

    const sample = document.createElement("canvas");
    const size = 2 * radius + 1;
    sample.width = sample.height = size;
    const context = sample.getContext("2d");
    if (!context) throw new Error("Cannot sample the rendered stone");
    context.drawImage(image, Math.round(x) - radius, Math.round(y) - radius, size, size, 0, 0, size, size);

    function isGold(data: Uint8ClampedArray, offset: number) {
      return Math.abs(data[offset] - 227) < 18 &&
        Math.abs(data[offset + 1] - 196) < 18 &&
        Math.abs(data[offset + 2] - 140) < 18;
    }

    const pixels = context.getImageData(0, 0, size, size).data;
    let peripheralPixels = 0;
    let peripheralGold = 0;
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        const distance = Math.hypot(col - radius, row - radius) / radius;
        if (distance >= 0.72 && distance <= 1.03) {
          peripheralPixels++;
          if (isGold(pixels, 4 * (row * size + col))) peripheralGold++;
        }
      }
    }

    const center = context.getImageData(radius - 2, radius - 2, 5, 5).data;
    let redMinusGreen = 0;
    let centerGold = 0;
    for (let i = 0; i < center.length; i += 4) {
      redMinusGreen += center[i] - center[i + 1];
      if (isGold(center, i)) centerGold++;
    }

    return {
      highlighted: peripheralGold > peripheralPixels * 0.1,
      redMinusGreen,
      centerGold,
    };
  }, { png: screenshot.toString("base64"), x, y, radius });
}

async function isStoneHighlighted(page: Page, canvas: Locator, index: number, azimuth: number) {
  return (await sampleStone(page, canvas, index, azimuth)).highlighted;
}

test("syncs the highlighted stone with the list and retains it after edits", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");

  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  const first = pieces.getByRole("button", { name: /Pieza 1/ });
  const third = pieces.getByRole("button", { name: /Pieza 3/ });
  const canvas = page.locator("canvas");
  const orientation = "data-camera-orientation";

  await expect(canvas).toHaveAttribute(orientation, "16.000,65.000", { timeout: 15_000 });
  await expect(first).toHaveAttribute("aria-pressed", "false");
  await expect(third).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => isStoneHighlighted(page, canvas, 0, 16)).toBe(false);
  await expect.poll(() => isStoneHighlighted(page, canvas, 2, 16)).toBe(false);

  const { x, y } = await stoneProjection(canvas, 0, 16);
  await canvas.click({ position: { x, y } });
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => isStoneHighlighted(page, canvas, 0, 16)).toBe(true);

  await first.focus();
  await page.keyboard.press("Tab");
  await expect(pieces.getByRole("button", { name: "Plata .925 8mm", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(third).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(third).toHaveAttribute("aria-pressed", "true");
  await expect(first).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => isStoneHighlighted(page, canvas, 2, 16)).toBe(true);
  await expect.poll(() => isStoneHighlighted(page, canvas, 0, 16)).toBe(false);

  await page.getByRole("button", { name: "Derecha", exact: true }).click();
  await expect(canvas).toHaveAttribute(orientation, "42.000,65.000", { timeout: 10_000 });
  await expect(third).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => isStoneHighlighted(page, canvas, 2, 42)).toBe(true);

  const platePoint = await stoneProjection(canvas, 1, 42);
  await canvas.click({ position: { x: platePoint.x, y: platePoint.y } });
  await expect(pieces.getByRole("button", { name: "Plata .925 8mm", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Usar plata .925 16mm" }).click();
  await editorTab(page, "Catálogo").click();
  await expect(pieces.getByRole("listitem").nth(1)).toHaveText("Plata .925 16mm");
  await expect(pieces.getByRole("button", { name: "Plata .925 16mm", exact: true })).toHaveAttribute("aria-pressed", "true");
  await third.press("Enter");
  await expect(third).toHaveAttribute("aria-pressed", "true");
  await expect(first).toHaveAttribute("aria-pressed", "false");
  await expect(canvas).toHaveAttribute(orientation, "42.000,65.000");
  await expect.poll(() => isStoneHighlighted(page, canvas, 2, 42)).toBe(true);
});

test("changes the selected stone material without moving the camera or other pieces", async ({ page }) => {
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  await page.getByRole("switch", { name: "Modo oscuro" }).click();

  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  const canvas = page.locator("canvas");
  const orientation = "data-camera-orientation";
  const catalog = page.getByRole("group", { name: "Catálogo de demostración" });
  const green = catalog.getByRole("button", { name: "Usar jade · 8 mm" });
  const terracotta = catalog.getByRole("button", { name: "Usar jaspe rojo · 8 mm" });

  await editorTab(page, "Catálogo").click();
  await expect(green).toHaveText(/Jade.*8 mm/);
  await expect(terracotta).toHaveText(/Jaspe rojo.*8 mm/);
  await expect(green.locator('[aria-hidden="true"]')).toHaveCSS("background-color", "rgb(81, 99, 92)");
  await expect(terracotta.locator('[aria-hidden="true"]')).toHaveCSS("background-color", "rgb(160, 75, 57)");
  await expect(green).toBeDisabled();
  await expect(terracotta).toBeDisabled();
  await expect(canvas).toHaveAttribute(orientation, "16.000,65.000");
  await editorTab(page, "Catálogo").click();
  await pieces.getByRole("button", { name: /Pieza 3/ }).press("Enter");
  await editorTab(page, "Catálogo").click();
  await expect(green).toHaveAttribute("aria-pressed", "true");
  await expect(terracotta).toHaveAttribute("aria-pressed", "false");
  await expect(terracotta).toBeEnabled();
  await expect.poll(() => isStoneHighlighted(page, canvas, 2, 16)).toBe(true);
  // The center sample measures the material independently of the gold outline.
  await expect.poll(async () => (await sampleStone(page, canvas, 2, 16)).redMinusGreen)
    .toBeLessThan(0);

  await expect(green.locator('[aria-hidden="true"]')).toHaveCSS("box-shadow", /rgb\(198, 166, 107\).*2px/);
  await green.focus();
  await page.keyboard.press("Tab");
  await expect(terracotta).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(terracotta).toHaveAttribute("aria-pressed", "true");
  await expect(terracotta).toBeFocused();
  await expect(terracotta.locator('[aria-hidden="true"]')).toHaveCSS("box-shadow", /rgb\(198, 166, 107\).*2px/);
  await expect(terracotta.locator("span").nth(1)).toHaveCSS("background-color", "rgb(198, 166, 107)");
  await expect(terracotta).toHaveCSS("outline-style", "solid");
  await expect(terracotta).toHaveCSS("outline-width", "2px");
  await expect(terracotta).toHaveCSS("outline-color", "rgb(245, 245, 245)");
  await expect(terracotta).toHaveCSS("outline-offset", "2px");
  await expect(green).toHaveAttribute("aria-pressed", "false");
  await expect(green.locator("span").nth(1)).toHaveCSS("background-color", "rgb(41, 41, 41)");
  await editorTab(page, "Catálogo").click();
  await expect(pieces.getByRole("button", { name: "Jaspe rojo · 8 mm · Pieza 3", pressed: true }))
    .toBeVisible();
  await expect(pieces.getByRole("listitem")).toHaveCount(3);
  await expect(pieces.getByRole("listitem").nth(1)).toHaveText("Plata .925 8mm");
  await expect(pieces.getByRole("button", { name: "Jade · 8 mm · Pieza 1" })).toBeVisible();
  await expect(canvas).toHaveAttribute(orientation, "16.000,65.000");
  await expect.poll(async () => {
    const sample = await sampleStone(page, canvas, 2, 16);
    return {
      goldOutline: sample.highlighted,
      warmMaterial: sample.redMinusGreen > 0,
      goldPixelsInCenter: sample.centerGold,
    };
  }).toEqual({ goldOutline: true, warmMaterial: true, goldPixelsInCenter: 0 });
  await expect.poll(async () => (await sampleStone(page, canvas, 0, 16)).redMinusGreen)
    .toBeLessThan(0);
});
