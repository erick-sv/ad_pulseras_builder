import { expect, test } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

test("persists distinct cart designs across reloads and allows removal", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Visor 3D" }))
    .toContainText("Pulsera de ejemplo · 20 piezas y placa");
  const wrist = page.getByRole("combobox", { name: "Circunferencia de muñeca" });
  await wrist.selectOption("15");
  await page.getByRole("combobox", { name: "Tamaño de piedra" }).selectOption("10");
  const add = page.getByRole("button", { name: "Agregar al carrito", exact: true });
  await editorTab(page, "Resumen").click();
  await add.click();
  await editorTab(page, "Talla y diámetro").click();
  await wrist.selectOption("16");
  await editorTab(page, "Resumen").click();
  await add.click();

  await page.reload();
  await page.getByRole("button", { name: "Carrito, 2 artículos" }).click();
  const cart = page.getByRole("region", { name: "Carrito", exact: true });
  await expect(cart.getByRole("heading", { name: /^Pulsera / })).toHaveCount(2);
  await expect(cart.getByText(/15 cm · 15 piezas/)).toBeVisible();
  await expect(cart.getByText(/16 cm · 16 piezas/)).toBeVisible();
  await expect(cart.getByText("$7,000 MXN", { exact: true })).toBeVisible();
  const firstThumbnail = cart.getByRole("img", { name: "Vista previa de Pulsera 1" });
  const secondThumbnail = cart.getByRole("img", { name: "Vista previa de Pulsera 2" });
  await expect(firstThumbnail).toHaveJSProperty("naturalWidth", 224);
  await expect(secondThumbnail).toHaveJSProperty("naturalWidth", 224);
  expect(await firstThumbnail.getAttribute("src")).not.toEqual(await secondThumbnail.getAttribute("src"));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  const removedThumbnail = await firstThumbnail.getAttribute("src");
  await cart.getByRole("button", { name: "Eliminar Pulsera 1", exact: true }).click();
  expect(await page.evaluate(() => localStorage.getItem("ad-bracelet-cart-v1"))).not.toContain(removedThumbnail);
  await expect(cart.getByText(/15 cm · 15 piezas/)).toHaveCount(0);
  await expect(cart.getByText(/16 cm · 16 piezas/)).toBeVisible();
  await cart.getByRole("button", { name: "Eliminar Pulsera 1", exact: true }).click();
  await expect(cart.getByText("El carrito está vacío.")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("ad-bracelet-cart-v1"))).toBeNull();
  await expect(cart.getByRole("button", { name: "Comprar", exact: true })).toBeDisabled();
  await page.reload();
  await expect(page.getByRole("button", { name: "Carrito, 0 artículos" })).toBeVisible();
});

test("does not save a thumbnail while a texture used by the design is loading", async ({ page }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  let releaseTexture!: () => void;
  const textureGate = new Promise<void>((resolve) => { releaseTexture = resolve; });
  const pattern = "**/assets/materials/agata-negra.webp";
  await page.route(pattern, async (route) => {
    await textureGate;
    await route.continue();
  });

  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption("15");
    await page.getByRole("combobox", { name: "Tamaño de piedra" }).selectOption("10");
    await expect(page.getByRole("region", { name: "Visor 3D" }).locator("canvas"))
      .toHaveAttribute("data-camera-orientation", { timeout: 15_000 });
    await editorTab(page, "Resumen").click();
    const add = page.getByRole("button", { name: "Agregar al carrito", exact: true });
    const readCart = () => page.evaluate(() => JSON.parse(localStorage.getItem("ad-bracelet-cart-v1") ?? "[]"));
    await add.click();
    const firstCart = await readCart();
    expect(firstCart).toHaveLength(1);
    expect(firstCart[0]).toMatchObject({ quantity: 1 });
    expect(firstCart[0]).not.toHaveProperty("thumbnail");

    const loaded = page.waitForResponse((response) => response.ok() && response.url().endsWith("/agata-negra.webp"));
    releaseTexture();
    await loaded;
    await expect.poll(async () => {
      await add.click();
      return (await readCart())[0].thumbnail;
    }, { timeout: 15_000 }).toMatch(/^data:image\/jpeg;base64,/);
    expect(await readCart()).toHaveLength(1);
  } finally {
    releaseTexture();
  }
});
