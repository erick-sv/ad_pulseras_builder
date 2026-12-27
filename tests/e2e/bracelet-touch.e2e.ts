import { expect, test } from "@playwright/test";
import { stoneProjection } from "./fixtures/stone-projection";

test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });

test("rotates freely and zooms with touch without exposing angle buttons", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/tests/e2e/fixtures/bracelet-editor.html");

  const canvas = page.getByRole("region", { name: "Visor 3D" }).locator("canvas");
  await expect(canvas).toHaveAttribute("data-camera-orientation", "16.000,65.000", { timeout: 15_000 });
  await expect(page.getByRole("button", { name: /^Vistas ·/ })).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Ángulos de la pulsera" })).toHaveCount(0);
  const background = page.locator("header").getByRole("switch", { name: "Modo oscuro" });
  await expect(background).not.toBeChecked();
  await background.tap();
  await expect(background).toBeChecked();
  await background.tap();
  await expect(background).not.toBeChecked();
  await canvas.scrollIntoViewIfNeeded();
  const bounds = (await canvas.boundingBox())!;
  const touch = await page.context().newCDPSession(page);
  const pieces = page.getByRole("region", { name: "Piezas de la pulsera" });
  const selected = pieces.locator('button[aria-pressed="true"]');
  const jade = pieces.getByRole("button", { name: "Jade · 8 mm · Pieza 1", exact: true });

  async function stonePoint(index: number) {
    const [azimuth, polar] = (await canvas.getAttribute("data-camera-orientation"))!.split(",").map(Number);
    const point = await stoneProjection(canvas, index, azimuth, polar);
    return { x: Math.round(bounds.x + point.x), y: Math.round(bounds.y + point.y) };
  }

  await expect(selected).toHaveCount(0);
  const tap = await stonePoint(0);
  await page.touchscreen.tap(tap.x, tap.y);
  await expect(jade).toHaveAttribute("aria-pressed", "true");
  await expect(selected).toHaveCount(1);

  const dragStart = await stonePoint(2);
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [dragStart] });
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchMove", touchPoints: [{ x: dragStart.x + 45, y: dragStart.y - 30 }],
  });
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(canvas).not.toHaveAttribute("data-camera-orientation", "16.000,65.000");
  await expect(jade).toHaveAttribute("aria-pressed", "true");
  await expect(selected).toHaveCount(1);

  const beforePinch = Number(await canvas.getAttribute("data-camera-distance"));
  const otherStone = await stonePoint(2);
  const center = { x: Math.round(bounds.x + bounds.width / 2), y: Math.round(bounds.y + bounds.height / 2) };
  const inner = {
    x: Math.round((otherStone.x + center.x) / 2),
    y: Math.round((otherStone.y + center.y) / 2),
  };
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchStart", touchPoints: [{ ...otherStone, id: 0 }, { ...inner, id: 1 }],
  });
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchMove", touchPoints: [{ ...otherStone, id: 0 }, { ...center, id: 1 }],
  });
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(async () => Number(await canvas.getAttribute("data-camera-distance"))).toBeLessThan(beforePinch);
  await expect(jade).toHaveAttribute("aria-pressed", "true");
  await expect(selected).toHaveCount(1);
  await touch.detach();
});
