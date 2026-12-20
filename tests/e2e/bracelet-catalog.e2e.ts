import { expect, test, type Locator, type Page } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

const eightMillimeterStone = {
  name: "Material de prueba",
  diameterMm: 8,
  color: "#4c6252",
  textureUrl: "assets/materials/agata-rosa.webp",
  roughness: 0.3,
};

test("retries a failed catalog request and offers an 8 mm-only catalog", async ({ page }) => {
  let attempts = 0;
  await page.route("**/catalog/materials.json", (route) => {
    attempts++;
    return attempts === 1
      ? route.fulfill({ status: 503 })
      : route.fulfill({ json: [eightMillimeterStone] });
  });
  await page.goto("/");
  await expect(page.getByRole("status")).toContainText("No se pudo cargar el catálogo");
  await page.getByRole("button", { name: "Reintentar" }).click();
  const diameter = page.getByRole("combobox", { name: "Tamaño de piedra" });
  await expect(diameter.locator('option[value="10"]')).toBeDisabled();
  await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption("15");
  await diameter.selectOption("8");
  await expect(page.getByRole("region", { name: "Piezas de la pulsera" }).getByRole("listitem")).toHaveCount(22);
  await expect(page.getByRole("group", { name: "Materiales AD" })
    .getByRole("button", { name: "Usar material de prueba · 8 mm" })).toBeVisible();
  expect(attempts).toBe(2);
});

async function countStoneColors(page: Page, canvas: Locator) {
  const png = (await canvas.screenshot({
    scale: "css",
    style: '[aria-controls="bracelet-view-controls"] { visibility: hidden; }',
  })).toString("base64");
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = "data:image/png;base64," + data;
    await image.decode();
    const bitmap = document.createElement("canvas");
    bitmap.width = image.width;
    bitmap.height = image.height;
    const context = bitmap.getContext("2d");
    if (!context) throw new Error("Cannot sample the rendered stones");
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, bitmap.width, bitmap.height).data;
    let pink = 0;
    let blue = 0;
    for (let offset = 0; offset < pixels.length; offset += 4) {
      const red = pixels[offset];
      const green = pixels[offset + 1];
      const blueChannel = pixels[offset + 2];
      if (red > green + 30 && red > blueChannel + 25) pink++;
      if (blueChannel > red + 45 && blueChannel > green + 30) blue++;
    }
    return { pink, blue };
  }, png);
}

test("uses the current base color if a shared material's next texture fails", async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 900, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const pinkTexture = "assets/materials/test-pink.webp";
  const failedTexture = "assets/materials/texture-fails.webp";
  await page.route(`**/${pinkTexture}`, (route) => route.fulfill({
    contentType: "image/svg+xml",
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="#f03e70"/></svg>',
  }));
  await page.route("**/catalog/materials.json", (route) => route.fulfill({
    json: [{ ...eightMillimeterStone, textureUrl: pinkTexture }, {
      ...eightMillimeterStone,
      diameterMm: 10,
      color: "#2054c0",
      textureUrl: failedTexture,
    }],
  }));
  await page.route(`**/${failedTexture}`, (route) => route.abort());
  const loaded = page.waitForResponse((response) => response.ok() && response.url().endsWith(pinkTexture));
  await page.goto("/");
  await loaded;
  await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption("15");
  const diameter = page.getByRole("combobox", { name: "Tamaño de piedra" });
  await diameter.selectOption("8");
  const canvas = page.getByRole("region", { name: "Visor 3D" }).locator("canvas");
  await expect.poll(async () => (await countStoneColors(page, canvas)).pink, { timeout: 20_000 })
    .toBeGreaterThan(500);

  await editorTab(page, "Talla y diámetro").click();
  const failure = page.waitForEvent("requestfailed", (request) => request.url().endsWith(failedTexture));
  await diameter.selectOption("10");
  await failure;
  await expect.poll(async () => (await countStoneColors(page, canvas)).blue, { timeout: 20_000 })
    .toBeGreaterThan(500);
  expect((await countStoneColors(page, canvas)).pink).toBeLessThan(100);
});
