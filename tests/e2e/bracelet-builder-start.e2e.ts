import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

test("prefills measured and estimated sizes and edits individual stones only in the catalog", async ({ page }) => {
  test.setTimeout(60_000);
  await page.route("**/catalog/materials.json", (route) => route.fulfill({
    json: [
      { name: "Jade", diameterMm: 8, color: "#51635c", textureUrl: "assets/materials/agata-verde.webp", roughness: 0.26 },
      { name: "Jaspe rojo", diameterMm: 8, color: "#a04b39", textureUrl: "assets/materials/cornalina.webp", roughness: 0.34 },
      { name: "Jade", diameterMm: 10, color: "#51635c", textureUrl: "assets/materials/agata-verde.webp", roughness: 0.26 },
    ],
  }));
  await page.goto("/");
  const wrist = page.getByRole("combobox", { name: "Circunferencia de muñeca" });
  const diameter = page.getByRole("combobox", { name: "Tamaño de piedra" });
  const viewer = page.getByRole("region", { name: "Visor 3D" });
  const canvas = viewer.locator("canvas");
  await expect(canvas).toBeVisible();
  await expect(wrist).toHaveValue("");
  await expect(diameter).toHaveValue("");
  await expect(page.getByRole("tablist").getByRole("tab")).toHaveText(["Talla y diámetro", "Catálogo", "Resumen"]);
  await expect(editorTab(page, "Talla y diámetro")).toHaveAttribute("aria-selected", "true");
  await expect(editorTab(page, "Catálogo")).toBeDisabled();
  const pause = page.getByRole("button", { name: "Pausar giro" });
  await expect(pause).toHaveCount(0);
  await expect(canvas).toHaveAttribute("data-camera-orientation", /,/, { timeout: 15_000 });
  const orientation = await canvas.getAttribute("data-camera-orientation");
  await expect(canvas).not.toHaveAttribute("data-camera-orientation", orientation!);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await wrist.selectOption("15");
  await expect(canvas).toBeVisible();
  const previewCanvas = await canvas.elementHandle();
  await diameter.selectOption("8");
  await expect(canvas).toBeVisible();
  expect(await canvas.evaluate((node, initialCanvas) => node === initialCanvas, previewCanvas)).toBe(true);
  await expect(pause).toHaveCount(0);
  await expect(editorTab(page, "Catálogo")).toBeFocused();
  await expect(editorTab(page, "Catálogo")).toHaveAttribute("aria-selected", "true");
  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  const first = pieces.getByRole("button", { name: "Jade · 8 mm · Pieza 2", exact: true });
  await expect(pieces.getByRole("listitem")).toHaveCount(22);
  await first.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Usar jaspe rojo · 8 mm" }).click();
  const jasper = pieces.getByRole("button", { name: "Jaspe rojo · 8 mm · Pieza 2", exact: true });
  await expect(jasper).toHaveAttribute("aria-pressed", "true");
  await expect(pieces.getByRole("listitem")).toHaveCount(22);
  await expect(pieces.getByRole("listitem").first()).toHaveText("Plata .925 8mm");

  const measurements = page.getByRole("tabpanel", { name: "Talla y diámetro" });
  await editorTab(page, "Talla y diámetro").click();
  await expect(measurements.getByRole("status")).toContainText("El diseño actual coincide");
  await editorTab(page, "Catálogo").click();
  await pieces.getByRole("button", { name: "Plata .925 8mm", exact: true }).press("Enter");
  await page.getByRole("button", { name: "Usar plata .925 16mm" }).click();
  await editorTab(page, "Talla y diámetro").click();
  await expect(measurements.getByRole("status")).toContainText("Configuración inicial: 21 piezas de 8 mm y Plata .925 8mm.");
  await expect(measurements.getByRole("status")).toContainText("Ajuste pendiente de verificar");
  await expect(measurements.getByRole("status")).not.toContainText("El diseño actual coincide");
  await editorTab(page, "Catálogo").click();
  await expect(page.getByText("Ajuste pendiente de verificar.", { exact: true })).toHaveCount(0);

  await editorTab(page, "Resumen").click();
  const downloaded = page.waitForEvent("download");
  await page.getByRole("link", { name: "Descargar JSON" }).click();
  const download = await downloaded;
  expect(download.suggestedFilename()).toBe("pulsera-ad.json");
  expect(JSON.parse(await readFile(await download.path(), "utf8"))).toEqual({
    schemaVersion: 1,
    wristSizeCm: 15,
    pieces: [
      { position: 1, kind: "logo-plate", name: "Plata .925 16mm", material: "Plata .925", dimensionsMm: [17, 9, 8] },
      { position: 2, kind: "stone", material: "Jaspe rojo", diameterMm: 8, finish: "original" },
      ...Array.from({ length: 20 }, (_, index) => ({
        position: index + 3, kind: "stone", material: "Jade", diameterMm: 8, finish: "original",
      })),
    ],
  });

  await editorTab(page, "Talla y diámetro").click();
  await wrist.selectOption("20");
  await expect(editorTab(page, "Catálogo")).toHaveAttribute("aria-selected", "true");
  await expect(page.getByText("Ajuste pendiente de verificar.", { exact: true })).toHaveCount(0);
  await expect(pieces.getByRole("listitem")).toHaveCount(28);
  await expect(jasper).toHaveCount(0);

  await editorTab(page, "Talla y diámetro").click();
  await diameter.selectOption("10");
  await expect(editorTab(page, "Catálogo")).toHaveAttribute("aria-selected", "true");
  await editorTab(page, "Resumen").click();
  const summary = page.getByRole("region", { name: "Resumen de la pulsera" });
  await expect(summary.getByText("20 cm", { exact: true })).toBeVisible();
  await expect(summary.getByText("Jade · 10 mm · 20", { exact: true })).toBeVisible();
  await expect(summary).toContainText("Plata .925 8mm");
  await expect(summary.getByText("$3,500 MXN", { exact: true })).toHaveCount(2);
  await expect(summary.getByText("Cargo por pieza con logotipo")).toHaveCount(0);
  await expect(summary.getByRole("heading", { name: "Comprobaciones de composición" })).toHaveCount(0);
  await expect(summary.getByRole("heading", { name: "Muestra de referencia" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Agregar al carrito", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Ver render", exact: true })).toBeEnabled();
  await expect(summary).not.toContainText("Jaspe rojo");
  await editorTab(page, "Catálogo").click();
  await expect(pieces.getByRole("button", { pressed: true })).toHaveCount(0);
  await expect(pieces.getByRole("listitem")).toHaveCount(21);
  await pieces.getByRole("button", { name: "Plata .925 8mm", exact: true }).press("Enter");
  const plates = page.getByRole("group", { name: "Reemplazar pieza con logotipo" });
  await expect(plates.getByText(/incluida/i)).toHaveCount(0);
  await expect(plates.getByText("Plata .925 8mm", { exact: true })).toBeVisible();
  await expect(plates.getByText(/MXN en total$/)).toHaveCount(6);
  for (const [size, price] of [["8mm", "$3,500"], ["16mm", "$4,000"]]) {
    const silver = plates.getByRole("button", { name: `Usar plata .925 ${size}` });
    await expect(silver.getByText(`${price} MXN en total`, { exact: true })).toBeVisible();
    await expect(silver).toHaveAccessibleDescription(`${price} MXN en total`);
  }
  await expect(plates.locator("img")).toHaveCount(6);
  await plates.getByRole("button", { name: "Usar plata .925 16mm" }).click();
  await expect(pieces.getByRole("button", { name: "Plata .925 16mm", exact: true })).toHaveAttribute("aria-pressed", "true");
  await editorTab(page, "Resumen").click();
  await expect(summary.getByText("+$500 MXN", { exact: true })).toBeVisible();
  await expect(summary.getByText("$4,000 MXN", { exact: true })).toBeVisible();

  const add = page.getByRole("button", { name: "Agregar al carrito", exact: true });
  await add.click();
  await add.click();
  const cartToggle = page.getByRole("button", { name: /^Carrito,/ });
  await expect(cartToggle).toHaveAccessibleName("Carrito, 2 artículos");
  await cartToggle.click();
  const cart = page.getByRole("region", { name: "Carrito", exact: true });
  await expect(cart.getByRole("heading", { name: /^Pulsera / })).toHaveCount(1);
  await expect(cart.getByText("Plata .925 16mm", { exact: false })).toBeVisible();
  await expect(cart.getByText("$8,000 MXN", { exact: true })).toHaveCount(2);
  await cart.getByRole("button", { name: "Reducir cantidad de Pulsera 1" }).click();
  await expect(cartToggle).toHaveAccessibleName("Carrito, 1 artículo");
  await cart.getByRole("button", { name: "Aumentar cantidad de Pulsera 1" }).click();
  await cart.getByRole("button", { name: "Regresar al builder" }).click();
  await expect(add).toBeFocused();
  await expect(summary).toContainText("Plata .925 16mm");
  await cartToggle.click();

  const buy = cart.getByRole("button", { name: "Comprar", exact: true });
  await buy.click();
  const checkout = page.getByRole("region", { name: "Compra de demostración" });
  await expect(checkout.getByText("$8,000 MXN", { exact: true })).toBeVisible();
  await expect(checkout.getByRole("textbox", { name: "Número de tarjeta" })).toBeDisabled();
  await checkout.getByRole("button", { name: "Volver al carrito" }).click();
  await expect(cart.getByRole("heading", { name: "Carrito" })).toBeFocused();

  await buy.click();
  const confirm = checkout.getByRole("button", { name: "Confirmar compra de prueba" });
  const restoreRemoveItem = await page.evaluateHandle(() => {
    const original = Storage.prototype.removeItem;
    Storage.prototype.removeItem = function (key) {
      if (this === localStorage && key === "ad-bracelet-cart-v1") {
        throw new DOMException("Storage unavailable", "SecurityError");
      }
      original.call(this, key);
    };
    return () => { Storage.prototype.removeItem = original; };
  });
  const savedCart = await page.evaluate(() => localStorage.getItem("ad-bracelet-cart-v1"));
  expect(savedCart).not.toBeNull();
  await confirm.click();
  await expect(page.getByText("No se pudo vaciar el carrito guardado. Inténtalo de nuevo.")).toBeVisible();
  await expect(confirm).toBeVisible();
  await expect(page.getByRole("heading", { name: "Gracias por su compra" })).toHaveCount(0);
  await expect(cartToggle).toHaveAccessibleName("Carrito, 2 artículos");
  expect(await page.evaluate(() => localStorage.getItem("ad-bracelet-cart-v1"))).toBe(savedCart);
  await restoreRemoveItem.evaluate((restore) => restore());
  await confirm.click();
  const confirmation = page.getByRole("region", { name: "Gracias por su compra" });
  await expect(confirmation.getByRole("heading", { name: "Gracias por su compra" })).toBeFocused();
  await expect(confirmation.getByText(/^AD-DEMO-[0-9A-F]{8}$/)).toBeVisible();
  await expect(confirmation.getByText("$8,000 MXN", { exact: true })).toBeVisible();
  await expect(confirmation.getByRole("heading", { name: "Garantía de por vida" })).toBeVisible();
  await expect(confirmation.getByText(/Las condiciones y el canal de atención se confirmarán/)).toBeVisible();
  await expect(confirmation.getByText(/No se realizó ningún cargo/)).toBeVisible();
  await expect(confirmation.getByText("AD Jewelry Store", { exact: true })).toBeVisible();
  await expect(confirmation.getByText("Fecha de compra simulada", { exact: true })).toBeVisible();
  await expect(confirmation.locator("time")).toHaveAttribute("datetime", "2027-01-15");
  await confirmation.getByRole("button", { name: "Volver al builder" }).click();
  await expect(add).toBeFocused();
  await expect(cartToggle).toHaveAccessibleName("Carrito, 0 artículos");
  expect(await page.evaluate(() => localStorage.getItem("ad-bracelet-cart-v1"))).toBeNull();
  await expect(summary).toContainText("Plata .925 16mm");
});

test("starts the mobile preview with only the selected stone textures even when downloads fail", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const textures = new Set<string>();
  await page.route("**/assets/materials/*.webp", (route) => {
    textures.add(route.request().url());
    return route.abort();
  });
  await page.goto("/");
  await expect(page.locator("canvas[data-camera-orientation]")).toBeVisible();
  const colors = () => [...textures].filter((url) => !url.includes("-relieve"));
  await expect.poll(() => {
    const files = colors().map((url) => url.split("/").pop()).sort();
    return files.length === 3 || files.join(",") === "hematita-dorada.webp,lava-8.webp";
  }).toBe(true);
  for (const url of textures) {
    if (url.endsWith("/lava-relieve-8.webp")) expect(colors()).toContain(url.replace("-relieve", ""));
    else if (url.endsWith("/piedra-volcanica-relieve.webp")) expect(colors()).toContain(url.replace("-relieve", ""));
    else expect(colors()).toContain(url);
  }
  await expect(page.getByRole("combobox", { name: "Circunferencia de muñeca" })).toBeEnabled();
});

test("alternates between two available palettes across reloads in the same tab", async ({ page }) => {
  test.setTimeout(60_000);
  const names = new Set(["Jade verde oscuro", "Prehnita", "Ágata blanca",
    "Jade azul", "Jade azul cielo", "Hematita plateada"]);
  const catalog: { name: string; diameterMm: number; textureUrl: string }[] =
    JSON.parse(await readFile("public/catalog/materials.json", "utf8"));
  const subset = catalog.filter((item) => item.diameterMm === 8 && names.has(item.name));
  await page.route("**/catalog/materials.json", (route) => route.fulfill({ json: subset }));
  const loaded = new Set<string>();
  await page.route("**/assets/materials/*.webp", (route) => {
    for (const item of subset) {
      if (route.request().url().endsWith(item.textureUrl)) loaded.add(item.name);
    }
    return route.continue();
  });
  await page.goto("/");
  await expect.poll(() => loaded.size).toBe(3);
  await page.reload();
  await expect.poll(() => loaded.size).toBe(6);
});

test("loads the AD catalog from data and offers only the listed 10 mm stones", async ({ page }) => {
  const textureLoaded = page.waitForResponse((response) =>
    response.ok() && response.url().endsWith("/assets/materials/agata-negra.webp"));
  await page.goto("/");
  const diameter = page.getByRole("combobox", { name: "Tamaño de piedra" });
  await expect(diameter.locator('option[value="8"]')).toBeEnabled();
  await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption("20");
  await diameter.selectOption("10");
  await textureLoaded;
  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  await pieces.getByRole("button", { name: "Ágata negra · 10 mm · Pieza 2", exact: true }).press("Enter");
  const catalog = page.getByRole("group", { name: "Materiales AD" });
  await expect(catalog.getByRole("button")).toHaveCount(23);
  await expect(catalog.getByRole("button", { name: "Usar jade · 10 mm" })).toHaveCount(0);
  await expect(catalog.getByRole("button", { name: "Usar turmalina multicolor · 10 mm", exact: true })).toBeEnabled();
  await catalog.getByRole("button", { name: "Usar jaspe dálmata · 10 mm", exact: true }).click();
  await editorTab(page, "Resumen").click();
  const summary = page.getByRole("region", { name: "Resumen de la pulsera" });
  await expect(summary.getByText("Ágata negra · 10 mm · Mate · 19", { exact: true })).toBeVisible();
  await expect(summary.getByText("Jaspe dálmata · 10 mm · 1", { exact: true })).toBeVisible();
});

test("loads distinct 8 mm textures and relief maps independently of 10 mm assets", async ({ page }) => {
  const catalogResponse = page.waitForResponse("**/catalog/materials.json");
  await page.goto("/");
  const response = await catalogResponse;
  expect(response.ok()).toBe(true);
  type Material = { name: string; diameterMm: number; textureUrl: string; bumpUrl?: string };
  const catalog: Material[] = await response.json();
  const small = catalog.filter((material) => material.diameterMm === 8);
  const large = catalog.filter((material) => material.diameterMm === 10);
  expect(small).toHaveLength(32);
  expect(large).toHaveLength(23);
  expect(new Set(small.map((material) => material.textureUrl)).size).toBe(32);
  expect(small.find((material) => material.name === "Piedra volcánica")?.bumpUrl).toMatch(/\.webp$/);

  const maps = ({ textureUrl, bumpUrl }: Material) => bumpUrl ? [textureUrl, bumpUrl] : [textureUrl];
  const largeMaps = new Set(large.flatMap(maps));
  const smallMaps = small.flatMap(maps);
  expect(smallMaps.filter((path) => largeMaps.has(path))).toEqual([]);

  const failed = await page.evaluate(async (paths) => {
    const results = await Promise.all(paths.map(async (path) => {
      const image = new Image();
      image.src = new URL(path, document.baseURI).href;
      try {
        await image.decode();
        return null;
      } catch {
        return path;
      }
    }));
    return results.filter(Boolean);
  }, [...smallMaps, ...largeMaps]);
  expect(failed).toEqual([]);
});

test("offers the 32 AD variants at 8 mm and keeps the selected size after a replacement", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption("15");
  const diameter = page.getByRole("combobox", { name: "Tamaño de piedra" });
  await diameter.selectOption("8");
  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  await pieces.getByRole("button", { name: "Hematita plateada · 8 mm · Pieza 2", exact: true }).press("Enter");
  const catalog = page.getByRole("group", { name: "Materiales AD" });
  await page.setViewportSize({ width: 320, height: 820 });
  await expect(catalog.getByRole("button")).toHaveCount(32);
  const clippedNames = await catalog.getByRole("button").evaluateAll((buttons) =>
    buttons.filter((button) => button.scrollWidth > button.clientWidth || button.scrollHeight > button.clientHeight)
      .map((button) => button.textContent));
  expect(clippedNames).toEqual([]);
  await expect(catalog.getByRole("button", { name: /· 8 mm$/ })).toHaveCount(32);
  await catalog.getByRole("button", { name: "Usar jade verde y rosa (persa) · 8 mm", exact: true }).click();
  await expect(pieces.getByRole("button", { name: "Jade verde y rosa (persa) · 8 mm · Pieza 2", exact: true })).toHaveCount(1);
  await expect(pieces.getByRole("button", { name: /· 8 mm · Pieza / })).toHaveCount(21);
  await editorTab(page, "Talla y diámetro").click();
  await diameter.selectOption("10");
  await expect(catalog.getByRole("button")).toHaveCount(23);
  await expect(catalog.getByRole("button", { name: /· 8 mm$/ })).toHaveCount(0);
});

for (const color of ["Amarillo", "Blanco"]) test(`Oro 14k ${color} preserves physical sizes and prices through checkout`, async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption("15");
  await page.getByRole("combobox", { name: "Tamaño de piedra" }).selectOption("8");
  await page.getByRole("button", { name: "Plata .925 8mm", exact: true }).press("Enter");
  const smallGold = page.getByRole("button", { name: `Usar oro 14k ${color.toLowerCase()} 8mm` });
  const gold = page.getByRole("button", { name: `Usar oro 14k ${color.toLowerCase()} 16mm`, exact: true });
  await expect(gold).not.toBeInViewport();
  await smallGold.click();
  await expect(smallGold).toHaveAttribute("aria-pressed", "true");
  await expect(smallGold).toContainText("$14,000 MXN en total");
  await editorTab(page, "Resumen").click();
  const smallSummary = page.getByRole("region", { name: "Resumen de la pulsera" });
  await expect(smallSummary).toContainText(`Oro 14k ${color} 8mm · 9 × 7.25 × 5.25 mm`);
  await expect(smallSummary.getByText("$14,000 MXN", { exact: true })).toBeVisible();
  await editorTab(page, "Catálogo").click();
  await smallGold.focus();
  await page.keyboard.press("Tab");
  await expect(gold).toBeFocused();
  await expect(gold).toBeInViewport();
  await gold.click();
  await expect(gold).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await editorTab(page, "Resumen").click();
  const summary = page.getByRole("region", { name: "Resumen de la pulsera" });
  await expect(summary).toContainText(`Oro 14k ${color} 16mm · 17 × 9 × 8 mm`);
  await expect(summary.getByText("$19,000 MXN", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Agregar al carrito" }).click();
  await page.getByRole("button", { name: /^Carrito,/ }).click();
  const cart = page.getByRole("region", { name: "Carrito", exact: true });
  await expect(cart).toContainText(`Oro 14k ${color} 16mm`);
  await expect(cart).toContainText("$19,000 MXN por unidad");
  await cart.getByRole("button", { name: "Comprar", exact: true }).click();
  await expect(page.getByRole("region", { name: "Compra de demostración" })).toContainText("$19,000 MXN");
});

test("shows Make it real under the monogram for a two-second intro only", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const intro = page.locator('main > div[aria-hidden="true"]').filter({ hasText: "Make it real" });
  await expect(intro.getByText("Make it real", { exact: true })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1, name: "Make it real" })).toBeVisible();
  await expect(intro.locator('img[src$="/ad-monogram.svg"]')).toHaveCount(1);
  await expect(intro).toHaveCSS("animation-duration", "2s");
  await expect(intro).toHaveCSS("pointer-events", "none");
  await expect(intro).toBeHidden();
  await expect(page.locator("header").getByRole("img", { name: "AD" })).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(intro).toHaveCSS("display", "none");
});
