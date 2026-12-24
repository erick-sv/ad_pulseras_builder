import { expect, test } from "@playwright/test";
import { editorTab } from "./fixtures/editor-tabs";

const stones = [
  ["ónix", "onix"],
  ["amatista", "amatista"],
  ["granate", "granate"],
] as const;

const newStones = [
  ["jade", "jade"],
  ["piedra luna", "piedra-luna"],
  ["cuarzo rosa", "cuarzo-rosa"],
  ["ojo de tigre", "ojo-de-tigre"],
  ["lapislázuli", "lapislazuli"],
  ["jaspe rojo", "jaspe-rojo"],
] as const;

test("renders nine textured demo stones and supports editing at both diameters", async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 390, height: 900 });
  const loaded = [...newStones, ...stones].map(([, file]) => page.waitForResponse(
    (response) => response.url().endsWith(`/tests/e2e/fixtures/textures/${file}.webp`) && response.ok(),
  ));
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  await Promise.all(loaded);
  const canvas = page.locator("canvas");
  await expect(canvas).toHaveAttribute("data-camera-orientation", "16.000,65.000", { timeout: 15_000 });

  const catalog = page.getByRole("group", { name: "Catálogo de demostración" });
  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  await expect(catalog.getByRole("button")).toHaveCount(9);
  await pieces.getByRole("button", { name: "Jade · 8 mm · Pieza 1", exact: true }).press("Enter");
  const appearance: Buffer[] = [];
  for (const [name] of [...newStones, ...stones]) {
    const choice = page.getByRole("button", { name: `Usar ${name} · 8 mm`, exact: true });
    await choice.click();
    await expect(choice).toHaveAttribute("aria-pressed", "true");
    if (appearance.length) await expect.poll(() => canvas.screenshot()).not.toEqual(appearance.at(-1));
    appearance.push(await canvas.screenshot());
  }
  expect(new Set(appearance.map((image) => image.toString("base64"))).size).toBe(9);

  await editorTab(page, "Talla y diámetro").click();
  await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption("20");
  await page.getByRole("button", { name: "Cargar muestra" }).click();
  await editorTab(page, "Catálogo").click();
  await expect(catalog.getByRole("button")).toHaveCount(9);
  for (const [name] of [...newStones, ...stones]) {
    await expect(catalog.getByRole("button", { name: `Usar ${name} · 10 mm`, exact: true })).toBeVisible();
  }
  await expect(pieces.getByRole("button", { name: /Jade · 10 mm · Pieza/ })).toHaveCount(19);
  await expect(pieces.getByRole("listitem").first()).toHaveText("Placa grande .925");
  await pieces.getByRole("button", { name: "Jade · 10 mm · Pieza 2", exact: true }).press("Enter");
  await page.getByRole("button", { name: "Usar amatista · 10 mm", exact: true }).click();
  await expect(pieces.getByRole("button", { name: "Amatista · 10 mm · Pieza 2", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(canvas).toHaveAttribute("data-camera-orientation", "16.000,65.000");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("keeps the base-colored stone and working viewer if its texture fails", async ({ page }) => {
  const texture = "**/tests/e2e/fixtures/textures/amatista.webp";
  await page.route(texture, (route) => route.abort());
  const failed = page.waitForEvent("requestfailed", (request) => request.url().endsWith("/tests/e2e/fixtures/textures/amatista.webp"));
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");
  await failed;
  const canvas = page.locator("canvas");
  const select = page.getByRole("button", { name: "Jade · 8 mm · Pieza 1", exact: true });
  const amethyst = page.getByRole("button", { name: "Usar amatista · 8 mm", exact: true });
  await select.press("Enter");
  await amethyst.click();
  await expect(amethyst.locator('[aria-hidden="true"]')).toHaveCSS("background-color", "rgb(135, 88, 172)");
  await expect(canvas).toHaveAttribute("data-camera-orientation", "16.000,65.000");
  const fallback = await canvas.screenshot();

  await page.unroute(texture);
  const loaded = page.waitForResponse((response) => response.url().endsWith("/tests/e2e/fixtures/textures/amatista.webp") && response.ok());
  await page.reload();
  await loaded;
  await select.press("Enter");
  await amethyst.click();
  await expect(canvas).toHaveAttribute("data-camera-orientation", "16.000,65.000");
  await expect.poll(() => canvas.screenshot()).not.toEqual(fallback);
  await expect(page.getByRole("button", { name: "Amatista · 8 mm · Pieza 1", exact: true })).toHaveAttribute("aria-pressed", "true");
});
