import { test, expect } from "@playwright/test";

test("PWE2E-WEB-001: modular Web app loads and exposes the three code tabs", async ({ page }, testInfo) => {
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  await page.goto("/");
  await expect(page).toHaveTitle(/Alfa-Code/);
  await expect(page.getByRole("tab", { name: "HTML" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "CSS" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "JS" })).toBeVisible();
  await expect(page.locator(".cm-editor").first()).toBeVisible();

  await page.getByRole("tab", { name: "CSS" }).click();
  await expect(page.getByRole("tab", { name: "CSS" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#panel-css .cm-editor")).toBeVisible();

  await page.screenshot({
    path: testInfo.outputPath("web-editor-tabs.png"),
    fullPage: true
  });
  expect(pageErrors, "The modular Web app must not emit uncaught page errors").toEqual([]);
});
