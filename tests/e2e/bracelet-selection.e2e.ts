import { expect, test, type Locator, type Page } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";
import { MathUtils, PerspectiveCamera, Vector3 } from "three";

async function stoneProjection(canvas: Locator, index: number, azimuth: number) {
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("The demo canvas is not visible");

  const camera = new PerspectiveCamera(48, bounds.width / bounds.height);
  const distance = Number(await canvas.getAttribute("data-camera-distance"));
  if (!distance) throw new Error("The camera distance is not available");
  camera.position.setFromSphericalCoords(distance, MathUtils.degToRad(65), MathUtils.degToRad(azimuth));
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();

  // The demo arranges three pieces clockwise from the top of the ring.
  const angle = Math.PI / 2 - (2 * Math.PI * index) / 3;
  const center = new Vector3(2.1 * Math.cos(angle), 2.1 * Math.sin(angle), 0);
  const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const point = center.clone().project(camera);
  const edge = center.addScaledVector(right, 0.46).project(camera);

  return {
    x: (point.x + 1) * bounds.width / 2,
    y: (1 - point.y) * bounds.height / 2,
    radius: Math.ceil(Math.abs(edge.x - point.x) * bounds.width / 2),
  };
}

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

  await expect(canvas).toHaveAttribute(orientation, "28.000,65.000");
  await expect(first).toHaveAttribute("aria-pressed", "false");
  await expect(third).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => isStoneHighlighted(page, canvas, 0, 28)).toBe(false);
  await expect.poll(() => isStoneHighlighted(page, canvas, 2, 28)).toBe(false);

  const { x, y } = await stoneProjection(canvas, 0, 28);
  await canvas.click({ position: { x, y } });
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => isStoneHighlighted(page, canvas, 0, 28)).toBe(true);

  await first.focus();
  await page.keyboard.press("Tab");
  await expect(pieces.getByRole("button", { name: "Mover cuenta de la pieza 1" })).toBeFocused();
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

  await editorTab(page, "Placa").click();
  await page.getByRole("button", { name: "Usar placa grande" }).click();
  await editorTab(page, "Cuentas").click();
  await expect(pieces.getByRole("listitem").nth(1)).toHaveText("Placa grande");
  await expect(third).toHaveAttribute("aria-pressed", "true");
  await expect(first).toHaveAttribute("aria-pressed", "false");
  await expect(canvas).toHaveAttribute(orientation, "118.000,65.000");
  await expect.poll(() => isStoneHighlighted(page, canvas, 2, 118)).toBe(true);
});

test("changes the selected stone material without moving the camera or other pieces", async ({ page }) => {
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");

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
  await expect(canvas).toHaveAttribute(orientation, "28.000,65.000");
  await editorTab(page, "Cuentas").click();
  await pieces.getByRole("button", { name: /Pieza 3/ }).click();
  await editorTab(page, "Catálogo").click();
  await expect(green).toHaveAttribute("aria-pressed", "true");
  await expect(terracotta).toHaveAttribute("aria-pressed", "false");
  await expect(terracotta).toBeEnabled();
  await expect.poll(() => isStoneHighlighted(page, canvas, 2, 28)).toBe(true);
  // The center sample measures the material independently of the gold outline.
  await expect.poll(async () => (await sampleStone(page, canvas, 2, 28)).redMinusGreen)
    .toBeLessThan(0);

  await expect(green).toHaveCSS("border-top-color", "rgb(198, 166, 107)");
  await green.focus();
  await page.keyboard.press("Tab");
  await expect(terracotta).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(terracotta).toHaveAttribute("aria-pressed", "true");
  await expect(terracotta).toBeFocused();
  await expect(terracotta).toHaveCSS("border-top-color", "rgb(198, 166, 107)");
  await expect(terracotta).toHaveCSS("border-top-width", "2px");
  await expect(terracotta).toHaveCSS("outline-style", "solid");
  await expect(terracotta).toHaveCSS("outline-width", "2px");
  await expect(terracotta).toHaveCSS("outline-color", "rgb(245, 245, 245)");
  await expect(terracotta).toHaveCSS("outline-offset", "2px");
  await expect(green).toHaveAttribute("aria-pressed", "false");
  await expect(green).toHaveCSS("border-top-color", "rgb(56, 56, 56)");
  await editorTab(page, "Cuentas").click();
  await expect(pieces.getByRole("button", { name: "Jaspe rojo · 8 mm · Pieza 3", pressed: true }))
    .toBeVisible();
  await expect(pieces.getByRole("listitem")).toHaveCount(3);
  await expect(pieces.getByRole("listitem").nth(1)).toHaveText("Placa chica");
  await expect(pieces.getByRole("button", { name: "Jade · 8 mm · Pieza 1" })).toBeVisible();
  await expect(canvas).toHaveAttribute(orientation, "28.000,65.000");
  await expect.poll(async () => {
    const sample = await sampleStone(page, canvas, 2, 28);
    return {
      goldOutline: sample.highlighted,
      warmMaterial: sample.redMinusGreen > 0,
      goldPixelsInCenter: sample.centerGold,
    };
  }).toEqual({ goldOutline: true, warmMaterial: true, goldPixelsInCenter: 0 });
  await expect.poll(async () => (await sampleStone(page, canvas, 0, 28)).redMinusGreen)
    .toBeLessThan(0);
});

test("swaps demo stones by pointer and keyboard without moving the plate or camera", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");

  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  const canvas = page.locator("canvas");
  const orientation = "data-camera-orientation";
  const handle = (index: number) => pieces.getByRole("button", { name: `Mover cuenta de la pieza ${index}` });
  const first = pieces.getByRole("button", { name: /Jaspe rojo.*Pieza 1/ });
  const third = pieces.getByRole("button", { name: /Jaspe rojo.*Pieza 3/ });

  await expect(canvas).toHaveAttribute(orientation, "28.000,65.000");
  await pieces.getByRole("button", { name: "Jade · 8 mm · Pieza 1" }).click();
  await editorTab(page, "Catálogo").click();
  await page.getByRole("button", { name: "Usar jaspe rojo" }).click();
  await editorTab(page, "Cuentas").click();
  await expect(first).toHaveAttribute("aria-pressed", "true");

  const source = handle(1);
  const target = pieces.getByRole("listitem").nth(2);
  await pieces.scrollIntoViewIfNeeded();
  const start = await source.boundingBox();
  const end = await target.boundingBox();
  if (!start || !end) throw new Error("The source handle or target row is not visible");
  const x = start.x + start.width / 2;
  const y = start.y + start.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  try {
    await page.mouse.move(x - 8, y);
    await expect(source).toHaveAttribute("aria-pressed", "true");
    await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 12 });
    await expect(target).toHaveCSS("outline-color", "rgb(198, 166, 107)");
  } finally {
    await page.mouse.up();
  }

  await expect(third).toHaveAttribute("aria-pressed", "true");
  await expect(pieces.getByRole("listitem").nth(1)).toHaveText("Placa chica");
  await expect(canvas).toHaveAttribute(orientation, "28.000,65.000");
  await expect.poll(async () => (await sampleStone(page, canvas, 2, 28)).redMinusGreen).toBeGreaterThan(0);
  await expect.poll(async () => (await sampleStone(page, canvas, 0, 28)).redMinusGreen).toBeLessThan(0);

  await handle(3).focus();
  await expect(handle(3)).toBeFocused();
  await page.keyboard.down("ArrowUp");
  try {
    await expect(handle(1)).toBeFocused();
    await expect(first).toHaveAttribute("aria-pressed", "true");
    // A second keydown without keyup is delivered with KeyboardEvent.repeat.
    await page.keyboard.down("ArrowUp");
    await expect(handle(1)).toBeFocused();
  } finally {
    await page.keyboard.up("ArrowUp");
  }

  await expect(first).toHaveAttribute("aria-pressed", "true");
  await expect(pieces.getByRole("listitem").nth(1)).toHaveText("Placa chica");
  await expect(canvas).toHaveAttribute(orientation, "28.000,65.000");
  await expect.poll(async () => (await sampleStone(page, canvas, 0, 28)).redMinusGreen).toBeGreaterThan(0);
  await expect.poll(async () => (await sampleStone(page, canvas, 2, 28)).redMinusGreen).toBeLessThan(0);
});

test("applies uniform and alternating materials while preserving the plate and view", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");

  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  const controls = page.getByRole("group", { name: "Patrones de demostración" });
  const canvas = page.locator("canvas");
  const orientation = "data-camera-orientation";

  await pieces.getByRole("button", { name: "Jade · 8 mm · Pieza 3" }).click();
  await page.getByRole("button", { name: "Derecha", exact: true }).click();
  await expect(canvas).toHaveAttribute(orientation, "118.000,65.000", { timeout: 10_000 });
  await editorTab(page, "Patrones").click();
  await controls.getByRole("button", { name: "Uniforme: Jaspe rojo" }).click();
  await editorTab(page, "Cuentas").click();

  await expect(pieces.getByRole("button", { name: "Jaspe rojo · 8 mm · Pieza 1" })).toBeVisible();
  const selected = pieces.getByRole("button", { name: "Jaspe rojo · 8 mm · Pieza 3", pressed: true });
  await expect(selected).toBeVisible();
  await expect(pieces.getByRole("listitem").nth(1)).toHaveText("Placa chica");
  await expect(canvas).toHaveAttribute(orientation, "118.000,65.000");
  await expect.poll(async () => (await sampleStone(page, canvas, 0, 118)).redMinusGreen).toBeGreaterThan(0);
  await expect.poll(async () => (await sampleStone(page, canvas, 2, 118)).redMinusGreen).toBeGreaterThan(0);

  await editorTab(page, "Patrones").click();
  await controls.getByRole("button", { name: "Alternado: Jade y Jaspe rojo" }).click();
  await editorTab(page, "Cuentas").click();

  await expect(pieces.getByRole("button", { name: "Jade · 8 mm · Pieza 1" })).toBeVisible();
  await expect(selected).toBeVisible();
  await expect(pieces.getByRole("listitem").nth(1)).toHaveText("Placa chica");
  await expect(canvas).toHaveAttribute(orientation, "118.000,65.000");
  await expect.poll(async () => (await sampleStone(page, canvas, 0, 118)).redMinusGreen).toBeLessThan(0);
  await expect.poll(async () => (await sampleStone(page, canvas, 2, 118)).redMinusGreen).toBeGreaterThan(0);
});
