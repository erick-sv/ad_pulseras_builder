import { expect, test } from "@playwright/test";

test("ignores a repeated arrow when another valid exchange is available", async ({ page }) => {
  await page.goto("/tests/e2e/fixtures/bracelet-keyboard.html");

  const rows = page.getByRole("listitem");
  const move = (position: number) => page.getByRole("button", { name: `Mover cuenta de la pieza ${position}` });
  const afterFirstMove = [
    /^Verde bosque · 8 mm · Pieza 1/,
    "Placa con logotipo",
    /^Terracota · 8 mm · Pieza 3/,
    /^Gris · 8 mm · Pieza 4/,
  ];

  await move(4).focus();
  await page.keyboard.down("ArrowUp");
  try {
    await expect(move(3)).toBeFocused();
    await expect(rows).toHaveText(afterFirstMove);

    // Playwright sends repeat=true while the same key remains down.
    await page.keyboard.down("ArrowUp");
    await expect(move(3)).toBeFocused();
    await expect(rows).toHaveText(afterFirstMove);
  } finally {
    await page.keyboard.up("ArrowUp");
  }

  // A fresh press proves that the repeated event had a valid destination.
  await page.keyboard.press("ArrowUp");
  await expect(move(1)).toBeFocused();
  await expect(rows).toHaveText([
    /^Terracota · 8 mm · Pieza 1/,
    "Placa con logotipo",
    /^Verde bosque · 8 mm · Pieza 3/,
    /^Gris · 8 mm · Pieza 4/,
  ]);
});
