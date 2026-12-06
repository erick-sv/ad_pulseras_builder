import type { Page } from "@playwright/test";

export function editorTab(page: Page, name: string) {
  return page.getByRole("tab", { name, exact: true });
}
