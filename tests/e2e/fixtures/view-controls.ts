import type { Page } from "@playwright/test";

export async function chooseBraceletView(page: Page, name: string) {
  const toggle = page.getByRole("button", { name: /^Vistas ·/ });
  if (await toggle.isVisible() && await toggle.getAttribute("aria-expanded") === "false") await toggle.click();
  await page.getByRole("group", { name: "Ángulos de la pulsera" }).getByRole("button", { name, exact: true }).click();
}
