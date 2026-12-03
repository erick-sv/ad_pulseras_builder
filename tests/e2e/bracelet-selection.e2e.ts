import { expect, test } from "@playwright/test";
import { MathUtils, PerspectiveCamera, Vector3 } from "three";

test("syncs selection between the list and viewer and retains it after edits", async ({ page }) => {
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

  // Project the first demo stone's world position into the initial camera viewport.
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("The demo canvas is not visible");
  const camera = new PerspectiveCamera(48, bounds.width / bounds.height);
  camera.position.setFromSphericalCoords(7.5, MathUtils.degToRad(65), MathUtils.degToRad(28));
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const projected = new Vector3(0, 2.1, 0).project(camera);

  const initialImage = await canvas.screenshot();
  await canvas.click({
    position: {
      x: (projected.x + 1) * bounds.width / 2,
      y: (1 - projected.y) * bounds.height / 2,
    },
  });
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => canvas.screenshot()).not.toEqual(initialImage);

  const firstImage = await canvas.screenshot();
  await third.click();
  await expect(third).toHaveAttribute("aria-pressed", "true");
  await expect(first).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => canvas.screenshot()).not.toEqual(firstImage);

  await page.getByRole("button", { name: "Derecha", exact: true }).click();
  await expect(canvas).toHaveAttribute(orientation, "118.000,65.000", { timeout: 10_000 });
  await expect(third).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Usar placa con logotipo b" }).click();
  await expect(pieces.getByRole("listitem").nth(1)).toHaveText("Placa con logotipo B");
  await expect(third).toHaveAttribute("aria-pressed", "true");
  await expect(first).toHaveAttribute("aria-pressed", "false");
  await expect(canvas).toHaveAttribute(orientation, "118.000,65.000");
});
