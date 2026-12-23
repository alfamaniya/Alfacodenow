import { test, expect } from "@playwright/test";

test("PWE2E-STANDALONE-001: standalone HTML loads and runs without external network access", async ({ page, context }, testInfo) => {
  const pageErrors = [];
  const externalRequests = [];
  const localOrigin = new URL(testInfo.project.use.baseURL).origin;

  page.on("pageerror", error => pageErrors.push(error.message));
  await context.route("**/*", async route => {
    const requestUrl = route.request().url();
    if (requestUrl.startsWith("data:") || requestUrl.startsWith("blob:")) {
      await route.continue();
      return;
    }
    if (new URL(requestUrl).origin === localOrigin) {
      await route.continue();
      return;
    }
    externalRequests.push(requestUrl);
    await route.abort("blockedbyclient");
  });

  await page.goto("/standalone.html");
  await expect(page).toHaveTitle(/Alfa-Code/);
  await expect(page.getByRole("tab", { name: "HTML" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "CSS" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "JS" })).toBeVisible();
  await expect(page.locator(".cm-editor").first()).toBeVisible();

  await page.getByRole("tab", { name: "JS" }).click();
  await expect(page.getByRole("tab", { name: "JS" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#panel-js .cm-editor")).toBeVisible();

  await page.screenshot({
    path: testInfo.outputPath("standalone-editor-tabs.png"),
    fullPage: true
  });
  expect(externalRequests, "Standalone must not request external resources").toEqual([]);
  expect(pageErrors, "Standalone must not emit uncaught page errors").toEqual([]);
});
