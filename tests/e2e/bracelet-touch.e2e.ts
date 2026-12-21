import { expect, test } from "@playwright/test";

test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });

test("rotates freely and zooms with touch without exposing angle buttons", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");
  await page.getByRole("combobox", { name: "Circunferencia de muñeca" }).selectOption("20");
  await page.getByRole("combobox", { name: "Tamaño de piedra" }).selectOption("10");

  const canvas = page.getByRole("region", { name: "Visor 3D" }).locator("canvas");
  await expect(canvas).toHaveAttribute("data-camera-orientation", "16.000,65.000", { timeout: 15_000 });
  await expect(page.getByRole("button", { name: /^Vistas ·/ })).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Ángulos de la pulsera" })).toHaveCount(0);
  await expect(page.getByRole("switch", { name: "Fondo gris" })).toBeVisible();
  await canvas.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await canvas.boundingBox())!;
  const center = { x: Math.round(x + width / 2), y: Math.round(y + height / 2) };
  const touch = await page.context().newCDPSession(page);

  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [center] });
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchMove", touchPoints: [{ x: center.x + 60, y: center.y + 35 }],
  });
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(canvas).not.toHaveAttribute("data-camera-orientation", "16.000,65.000");
  await expect(page.getByRole("button", { name: "Usar ágata rosa · 10 mm" })).toBeDisabled();

  const beforePinch = Number(await canvas.getAttribute("data-camera-distance"));
  const touchPair = (offset: number) => [-offset, offset].map((dx, id) => ({ x: center.x + dx, y: center.y, id }));
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: touchPair(25) });
  await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: touchPair(70) });
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(async () => Number(await canvas.getAttribute("data-camera-distance"))).toBeLessThan(beforePinch);
  await touch.detach();
});
