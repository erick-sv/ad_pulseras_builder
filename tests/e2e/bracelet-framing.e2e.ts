import { expect, test, type Locator, type Page } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

const views = [
  ["Frente", "28.000,65.000"], ["Atrás", "-152.000,65.000"],
  ["Izquierda", "-62.000,65.000"], ["Derecha", "118.000,65.000"],
  ["Arriba", "28.000,32.000"], ["Abajo", "28.000,148.000"],
] as const;

async function renderedBounds(page: Page, canvas: Locator) {
  const png = (await canvas.screenshot({ scale: "css" })).toString("base64");
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = "data:image/png;base64," + data;
    await image.decode();
    const bitmap = document.createElement("canvas");
    const width = bitmap.width = image.width;
    const height = bitmap.height = image.height;
    const context = bitmap.getContext("2d");
    if (!context) throw new Error("Cannot read the rendered bracelet");
    context.drawImage(image, 0, 0);

    const pixels = context.getImageData(0, 0, width, height).data;
    let count = 0;
    let inset = Math.min(width, height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const offset = (y * width + x) * 4;
        // A fractional canvas edge can include one pixel of the #1c1c1c panel.
        // Treat both flat gray backgrounds as empty, including their blended edge.
        const red = pixels[offset];
        const green = pixels[offset + 1];
        const blue = pixels[offset + 2];
        if (red === green && green === blue && red >= 16 && red <= 28) continue;
        count++;
        inset = Math.min(inset, x, y, width - 1 - x, height - 1 - y);
      }
    }
    return { count, inset };
  }, png);
}

for (const width of [1280, 900, 320]) {
  test(`fits all six views at ${width}px and keeps an intentional close-up`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
    const canvas = page.locator("canvas");
    const controls = page.getByRole("group", { name: "Ángulos de la pulsera" });

    for (const size of [null, "15", "20"]) {
      if (size !== null) {
        await editorTab(page, "Talla y diámetro").click();
        await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption(size);
        await page.getByRole("button", { name: "Cargar muestra" }).click();
      }
      for (const [name, orientation] of views) {
        await controls.getByRole("button", { name, exact: true }).click();
        await expect(canvas).toHaveAttribute("data-camera-orientation", orientation, { timeout: 15_000 });
        const { count, inset } = await renderedBounds(page, canvas);
        expect(count, `${size ?? "initial"} · ${name}: rendered bracelet pixels`).toBeGreaterThan(1_000);
        expect(inset, `${size ?? "initial"} · ${name}: margin around all visible geometry`).toBeGreaterThan(3);
      }
    }

    await canvas.hover();
    // OrbitControls applies one zoom step per wheel event.
    for (let step = 0; step < 16; step++) {
      await page.mouse.wheel(0, -120);
    }
    await expect(canvas).toHaveAttribute("data-camera-distance", "4.0000");
    await controls.getByRole("button", { name: "Frente", exact: true }).click();
    await expect(canvas).toHaveAttribute("data-camera-orientation", views[0][1], { timeout: 15_000 });
    await expect(canvas).toHaveAttribute("data-camera-distance", "4.0000");
  });
}
