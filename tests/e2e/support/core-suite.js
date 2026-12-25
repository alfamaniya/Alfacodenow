import { expect } from "@playwright/test";
const LOCAL_ORIGIN = "http://127.0.0.1:4173";
const VIEWPORTS = [
  { name: "desktop-1440x900", width: 1440, height: 900, catalogueId: "RSP-001" },
  { name: "desktop-1280x800", width: 1280, height: 800, catalogueId: null },
  { name: "tablet-768x1024", width: 768, height: 1024, catalogueId: "RSP-003" },
  { name: "mobile-390x844", width: 390, height: 844, catalogueId: "RSP-004/RSP-006" },
  { name: "mobile-short-390x667", width: 390, height: 667, catalogueId: null }
];
function codeEditor(page, tab = "html") {
  return page.locator("#panel-" + tab + " .cm-content");
}
function sourceBuffer(page, tab = "html") {
  return page.locator("#panel-" + tab + " textarea");
}
async function selectTab(page, tab) {
  await page.locator("#tab-" + tab).click();
  await expect(page.locator("#tab-" + tab)).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#panel-" + tab + " .cm-editor")).toBeVisible();
}
async function setCode(page, tab, value) {
  await selectTab(page, tab);
  await codeEditor(page, tab).fill(value);
  await expect(sourceBuffer(page, tab)).toHaveValue(value);
}
async function acceptCompletionOption(page, editor, popup, label) {
  const options = popup.locator("li");
  const targetIndex = await options.evaluateAll((items, target) =>
    items.findIndex(item => item.textContent?.includes(target)), label);
  if (targetIndex < 0) throw new Error("Completion option not found: " + label);

  const selected = popup.locator('li[aria-selected="true"]');
  const selectedIndex = await selected.count()
    ? await selected.evaluate(element => Array.from(element.parentElement.children).indexOf(element))
    : -1;
  const delta = targetIndex - selectedIndex;
  for (let step = 0; step < Math.abs(delta); step++) {
    await editor.press(delta > 0 ? "ArrowDown" : "ArrowUp");
  }
  await expect(selected).toContainText(label);
  // CodeMirror intentionally blocks completion interactions for 75ms after opening.
  await page.waitForTimeout(100);
  await editor.press("Enter");
}
export function registerAlfaCodeSuite(test, target, standalone = false) {
  test.describe(target + " editor E2E", () => {
    let pageErrors = [];
    let externalRequests = [];
    test.beforeEach(async ({ page, context }) => {
      pageErrors = [];
      externalRequests = [];
      page.on("pageerror", error => pageErrors.push(error.message));
      if (standalone) {
        await context.route("**/*", async route => {
          const requestUrl = route.request().url();
          if (requestUrl.startsWith("data:") || requestUrl.startsWith("blob:")) {
            await route.continue();
            return;
          }
          if (new URL(requestUrl).origin === LOCAL_ORIGIN) {
            await route.continue();
            return;
          }
          externalRequests.push(requestUrl);
          await route.abort("blockedbyclient");
        });
      }
      await page.goto(standalone ? "/standalone.html" : "/");
      await expect(page).toHaveTitle(/Alfa-Code/);
      await expect(page.locator(".cm-editor").first()).toBeVisible();
    });
    test.afterEach(async () => {
      expect(pageErrors, "No uncaught browser page errors are allowed").toEqual([]);
      if (standalone) {
        expect(externalRequests, "Standalone must not attempt external network requests").toEqual([]);
      }
    });
    test("SHELL-001: app starts and exposes a usable editor", async ({ page }, testInfo) => {
      await expect(page.getByRole("tab", { name: "HTML" })).toBeVisible();
      await expect(page.getByRole("tab", { name: "CSS" })).toBeVisible();
      await expect(page.getByRole("tab", { name: "JS" })).toBeVisible();
      await expect(page.locator("#previewFrame")).toBeVisible();
      await page.screenshot({ path: testInfo.outputPath(target.toLowerCase() + "-shell.png"), fullPage: true });
    });
    test("TAB-001/TAB-002/TAB-003/TAB-004/TAB-005/TAB-006: tabs keep independent buffers and selected state", async ({ page }) => {
      const samples = {
        html: "<!-- PW_HTML_TAB_MARKER -->",
        css: "/* PW_CSS_TAB_MARKER */",
        js: "// PW_JS_TAB_MARKER"
      };
      for (const tab of ["html", "css", "js"]) {
        await setCode(page, tab, samples[tab]);
        await expect(page.locator("#tab-" + tab)).toHaveAttribute("tabindex", "0");
        for (const other of ["html", "css", "js"].filter(value => value !== tab)) {
          await expect(page.locator("#tab-" + other)).toHaveAttribute("aria-selected", "false");
        }
      }
      for (const tab of ["html", "css", "js"]) {
        await selectTab(page, tab);
        await expect(sourceBuffer(page, tab)).toHaveValue(samples[tab]);
      }
    });
    test("EDT-002/EDT-003/EDT-004/EDT-008: CodeMirror edits synchronize to isolated source buffers", async ({ page }) => {
      await setCode(page, "html", "<h1>PW_HTML_BUFFER</h1>");
      await setCode(page, "css", ".pw-buffer { color: rgb(1, 2, 3); }");
      await setCode(page, "js", "const pwBuffer = true;");
      await expect(sourceBuffer(page, "html")).toHaveValue("<h1>PW_HTML_BUFFER</h1>");
      await expect(sourceBuffer(page, "css")).toHaveValue(".pw-buffer { color: rgb(1, 2, 3); }");
      await expect(sourceBuffer(page, "js")).toHaveValue("const pwBuffer = true;");
    });
    test("HIS-001/HIS-002: normal Undo and Redo operate on the active editor", async ({ page }) => {
      const original = "const pwHistory = 1;";
      await setCode(page, "js", original);
      await codeEditor(page, "js").fill(original + "\nconst pwHistoryAdded = 2;");
      await expect(sourceBuffer(page, "js")).toHaveValue(original + "\nconst pwHistoryAdded = 2;");
      await expect(page.locator("#editorUndoButton")).toBeEnabled();
      await page.locator("#editorUndoButton").click();
      await expect(sourceBuffer(page, "js")).toHaveValue(original);
      await expect(page.locator("#editorRedoButton")).toBeEnabled();
      await page.locator("#editorRedoButton").click();
      await expect(sourceBuffer(page, "js")).toHaveValue(original + "\nconst pwHistoryAdded = 2;");
    });
    test("HIS-007/HIS-008: one Undo and Redo restore all tabs after Project Reset", async ({ page }) => {
      const values = {
        html: "<h1>PW_RESET_HTML</h1>",
        css: ".pw-reset { color: red; }",
        js: "const pwReset = 3;"
      };
      for (const tab of ["html", "css", "js"]) await setCode(page, tab, values[tab]);
      page.once("dialog", dialog => dialog.accept());
      await page.locator("#projectResetButton").click();
      for (const tab of ["html", "css", "js"]) await expect(sourceBuffer(page, tab)).toHaveValue("");
      await page.locator("#editorUndoButton").click();
      for (const tab of ["html", "css", "js"]) await expect(sourceBuffer(page, tab)).toHaveValue(values[tab]);
      await page.locator("#editorRedoButton").click();
      for (const tab of ["html", "css", "js"]) await expect(sourceBuffer(page, tab)).toHaveValue("");
    });
    test("SRH-001/SRH-005/SRH-007: Search opens, finds a match, and closes", async ({ page }) => {
      const token = "PW_SEARCH_UNIQUE_TOKEN";
      await setCode(page, "html", "<p>" + token + "</p>");
      await page.locator("#editorSearchButton").click();
      const panel = page.locator(".cm-search");
      await expect(panel).toBeVisible();
      const searchInput = panel.locator('input[name="search"]');
      await searchInput.fill(token);
      await searchInput.press("End");
      await expect(page.locator(".cm-searchMatch").first()).toBeVisible();
      await panel.locator('button[name="next"]').click();
      await expect(page.locator(".cm-searchMatch-selected").first()).toBeVisible();
      await panel.locator('button[name="close"]').click();
      await expect(panel).toHaveCount(0);
    });
    test("FMT-003/FMT-005/FMT-006: JavaScript formatting is reversible", async ({ page }) => {
      const compact = "const answer=42;console.log(answer)";
      const formatted = "const answer = 42;\nconsole.log(answer);\n";
      await setCode(page, "js", compact);
      await page.locator("#editorFormatButton").click();
      await expect(sourceBuffer(page, "js")).toHaveValue(formatted);
      await page.locator("#editorUndoButton").click();
      await expect(sourceBuffer(page, "js")).toHaveValue(compact);
      await page.locator("#editorRedoButton").click();
      await expect(sourceBuffer(page, "js")).toHaveValue(formatted);
    });
    test("FMT-001/FMT-002: HTML and CSS Format Document produce readable output", async ({ page }) => {
      await setCode(page, "html", "<main><h1>PW Format HTML</h1></main>");
      await page.locator("#editorFormatButton").click();
      await expect(sourceBuffer(page, "html")).toHaveValue(/<main>\s*<h1>PW Format HTML<\/h1>\s*<\/main>/);
      await setCode(page, "css", ".pw-format{color:red;background:#fff}");
      await page.locator("#editorFormatButton").click();
      await expect(sourceBuffer(page, "css")).toHaveValue(/\.pw-format \{\s*color: red;\s*background: #fff;\s*\}/);
    });
    test("PRV-002: HTML edits are rendered in the live Preview", async ({ page }) => {
      const marker = "PW_PREVIEW_RENDER_MARKER";
      await setCode(page, "html", "<main><h1>" + marker + "</h1></main>");
      await expect(page.frameLocator("#previewFrame").getByRole("heading", { name: marker })).toBeVisible();
    });
    test("PW-SET-001: editor theme changes immediately and survives reload", async ({ page }) => {
      await page.getByRole("button", { name: "Settings" }).click();
      await expect(page.locator("#settingsView")).toBeVisible();
      await page.locator("#editorSettingTheme").selectOption("light");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
      await expect(page.locator("#editorSettingTheme")).toHaveValue("light");
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
      await page.getByRole("button", { name: "Settings" }).click();
      await expect(page.locator("#editorSettingTheme")).toHaveValue("light");
    });
    test("PST-004/PST-005/PST-006: all buffers, active tab, and Preview survive reload", async ({ page }) => {
      const values = {
        html: "<h1>PW_PERSIST_PREVIEW</h1>",
        css: ".pw-persist { color: rgb(4, 5, 6); }",
        js: "const pwPersist = 'ok';"
      };
      for (const tab of ["html", "css", "js"]) await setCode(page, tab, values[tab]);
      await selectTab(page, "css");
      await expect.poll(() => page.evaluate(() => localStorage.getItem("alfa-code:css"))).toContain("pw-persist");
      await expect.poll(() => page.evaluate(() => localStorage.getItem("alfa-code:html"))).toContain("PW_PERSIST_PREVIEW");
      await page.reload();
      await expect(page.locator("#tab-css")).toHaveAttribute("aria-selected", "true");
      for (const tab of ["html", "css", "js"]) {
        await selectTab(page, tab);
        await expect(sourceBuffer(page, tab)).toHaveValue(values[tab]);
      }
      await expect(page.frameLocator("#previewFrame").getByRole("heading", { name: "PW_PERSIST_PREVIEW" })).toBeVisible();
    });
    test("CMP-001: HTML snippet appears and Enter accepts the selected html5 snippet", async ({ page }) => {
      await setCode(page, "html", "html5");
      const editor = codeEditor(page, "html");
      await editor.press("Control+Space");
      const popup = page.locator(".cm-tooltip-autocomplete");
      await expect(popup).toBeVisible();
      await expect(popup).toContainText("html5");
      await acceptCompletionOption(page, editor, popup, "html5");
      await expect(sourceBuffer(page, "html")).toHaveValue(/<!doctype html>/i);
    });
    test("CMP-002: CSS snippet appears and Enter accepts the selected flex-center snippet", async ({ page }) => {
      await setCode(page, "css", "flex-center");
      const editor = codeEditor(page, "css");
      await editor.press("Control+Space");
      const popup = page.locator(".cm-tooltip-autocomplete");
      await expect(popup).toBeVisible();
      await expect(popup).toContainText("flex-center");
      await acceptCompletionOption(page, editor, popup, "flex-center");
      await expect(sourceBuffer(page, "css")).toHaveValue(/justify-content:\s*center;/);
    });
    test("CMP-003: JavaScript snippet appears and Enter accepts the selected dom-ready snippet", async ({ page }) => {
      await setCode(page, "js", "const dom = 1;\\nconst ready = 1;\\ndom-ready");
      const editor = codeEditor(page, "js");
      await editor.press("Control+Space");
      const popup = page.locator(".cm-tooltip-autocomplete");
      await expect(popup).toBeVisible();
      await expect(popup).toContainText("dom-ready");
      await acceptCompletionOption(page, editor, popup, "dom-ready");
      await expect(sourceBuffer(page, "js")).toHaveValue(/DOMContentLoaded/);
    });
    test("CMP-004: JavaScript Browser API completion is receiver-aware", async ({ page }) => {
      await setCode(page, "js", "window.lo");
      const editor = codeEditor(page, "js");
      await editor.press("Control+Space");
      const popup = page.locator(".cm-tooltip-autocomplete");
      await expect(popup).toBeVisible();
      await expect(popup).toContainText("localStorage");
      await acceptCompletionOption(page, editor, popup, "localStorage");
      await expect(sourceBuffer(page, "js")).toHaveValue("window.localStorage");
    });
    test("CLR-001/CLR-002/CLR-003: CSS color swatches update the source and support Undo/Redo", async ({ page }) => {
      const original = [
        ".pw-color {",
        "  color: #ff0000;",
        "  background-color: rgb(1, 2, 3);",
        "  border-color: hsl(240, 100%, 50%);",
        "  box-shadow: 0 0 2px rgba(4, 5, 6, 0.5);",
        "  text-decoration-color: hsla(120, 100%, 50%, 0.25);",
        "  outline-color: rebeccapurple;",
        '  --not-a-color: "#fff";',
        "  /* color: red; */",
        "}"
      ].join("\n");
      await setCode(page, "css", original);
      const swatches = page.locator("#panel-css .cm-css-color-swatch");
      await expect(swatches).toHaveCount(6);
      await expect(swatches.first()).toHaveAttribute("type", "color");
      await expect(swatches.first()).toHaveAttribute("aria-label", /Change CSS color/);
      await swatches.first().click();
      await swatches.first().evaluate(input => {
        input.value = "#123456";
        input.dispatchEvent(new Event("change", { bubbles: true }));
      });
      const changed = original.replace("color: #ff0000;", "color: #123456;");
      await expect(sourceBuffer(page, "css")).toHaveValue(changed);
      await page.locator("#editorUndoButton").click();
      await expect(sourceBuffer(page, "css")).toHaveValue(original);
      await page.locator("#editorRedoButton").click();
      await expect(sourceBuffer(page, "css")).toHaveValue(changed);
    });
    test("CLR-HTML-001/CLR-HTML-002: HTML inline styles and style blocks support color picking and Undo/Redo", async ({ page }) => {
      const original = [
        '<div style="color: #ff0000; background-color: rgba(1, 2, 3, 0.5)" title="#fff">#abc red</div>',
        '<style>.pw-html-color { border-color: hsl(240, 100%, 50%); outline-color: rebeccapurple; /* color: red; */ }</style>',
        '<script>const ignoredColor = "#fff";</script>',
        '<!-- <div style="color: blue"> -->'
      ].join("\n");
      await setCode(page, "html", original);
      const swatches = page.locator("#panel-html .cm-html-color-swatch");
      await expect(swatches).toHaveCount(4);
      await expect(swatches.first()).toHaveAttribute("type", "color");
      await expect(swatches.first()).toHaveAttribute("aria-label", /Change CSS color/);
      await swatches.first().click();
      await swatches.first().evaluate(input => {
        input.value = "#123456";
        input.dispatchEvent(new Event("change", { bubbles: true }));
      });
      const inlineChanged = original.replace("#ff0000", "#123456");
      await expect(sourceBuffer(page, "html")).toHaveValue(inlineChanged);
      await page.locator("#editorUndoButton").click();
      await expect(sourceBuffer(page, "html")).toHaveValue(original);
      await page.locator("#editorRedoButton").click();
      await expect(sourceBuffer(page, "html")).toHaveValue(inlineChanged);

      const styleBlockSwatch = swatches.nth(2);
      await styleBlockSwatch.click();
      await styleBlockSwatch.evaluate(input => {
        input.value = "#abcdef";
        input.dispatchEvent(new Event("change", { bubbles: true }));
      });
      const styleChanged = inlineChanged.replace("hsl(240, 100%, 50%)", "#abcdef");
      await expect(sourceBuffer(page, "html")).toHaveValue(styleChanged);
      await page.locator("#editorUndoButton").click();
      await expect(sourceBuffer(page, "html")).toHaveValue(inlineChanged);
      await page.locator("#editorRedoButton").click();
      await expect(sourceBuffer(page, "html")).toHaveValue(styleChanged);
    });
    test("EMM-001/EMM-002: explicit Emmet expansion works in HTML and CSS only", async ({ page }) => {
      await setCode(page, "html", "ul>li.item$*2");
      await codeEditor(page, "html").press("Control+Alt+e");
      await expect(sourceBuffer(page, "html")).toHaveValue(/<ul>[\s\S]*class="item1"[\s\S]*class="item2"/);
      await setCode(page, "css", ".pw-emmet {\n  m10\n}");
      const cssEditor = codeEditor(page, "css");
      await cssEditor.press("Control+End");
      await cssEditor.press("ArrowUp");
      await cssEditor.press("End");
      await cssEditor.press("Control+Alt+e");
      await expect(sourceBuffer(page, "css")).toHaveValue(/\.pw-emmet\s*\{\s*margin:\s*10px;?\s*\}/);
      const javascript = 'const abbreviation = "m10";';
      await setCode(page, "js", javascript);
      await codeEditor(page, "js").press("Control+Alt+e");
      await expect(sourceBuffer(page, "js")).toHaveValue(javascript);
    });
    for (const viewport of VIEWPORTS) {
      test("PWE2E-" + viewport.name + ": responsive editor remains available at " + viewport.width + "x" + viewport.height, async ({ page }, testInfo) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await expect(page.locator(".cm-editor").first()).toBeVisible();
        await expect(page.locator("#tab-html")).toBeVisible();
        await expect(page.locator("#tab-css")).toBeVisible();
        await expect(page.locator("#tab-js")).toBeVisible();
        if (viewport.width <= 640) {
          const layout = await page.evaluate(() => {
            const split = document.querySelector("#split");
            const editor = document.querySelector(".pane.left").getBoundingClientRect();
            const preview = document.querySelector(".pane.right").getBoundingClientRect();
            const header = document.querySelector(".header").getBoundingClientRect();
            const footer = document.querySelector(".footer").getBoundingClientRect();
            const splitRect = split.getBoundingClientRect();
            return {
              splitWidth: splitRect.width,
              split: {
                top: splitRect.top,
                bottom: splitRect.bottom,
                height: splitRect.height,
                clientHeight: split.clientHeight,
                scrollHeight: split.scrollHeight
              },
              headerBottom: header.bottom,
              footerTop: footer.top,
              editor: { top: editor.top, bottom: editor.bottom, width: editor.width },
              preview: { top: preview.top, bottom: preview.bottom, width: preview.width }
            };
          });
          expect(layout.preview.top, "Mobile Preview must be below the Editor").toBeGreaterThanOrEqual(layout.editor.bottom - 1);
          expect(layout.editor.width, "Mobile Editor must use the available split width").toBeGreaterThanOrEqual(layout.splitWidth * 0.98);
          expect(layout.preview.width, "Mobile Preview must use the available split width").toBeGreaterThanOrEqual(layout.splitWidth * 0.98);
          expect(layout.split.top, "Mobile content must start below the fixed header").toBeGreaterThanOrEqual(layout.headerBottom - 1);
          expect(layout.split.bottom, "Mobile content must end above the fixed footer").toBeLessThanOrEqual(layout.footerTop + 1);
          expect(layout.split.scrollHeight, "Stacked mobile panes must be scrollable when taller than the viewport")
            .toBeGreaterThan(layout.split.clientHeight);
          await page.locator("#split").evaluate(element => { element.scrollTop = element.scrollHeight; });
          const scrolled = await page.evaluate(() => {
            const split = document.querySelector("#split");
            const preview = document.querySelector(".pane.right").getBoundingClientRect();
            const footer = document.querySelector(".footer").getBoundingClientRect();
            return {
              previewTop: preview.top,
              previewBottom: preview.bottom,
              splitBottom: split.getBoundingClientRect().bottom,
              footerTop: footer.top,
              scrollTop: split.scrollTop,
              maxScrollTop: split.scrollHeight - split.clientHeight
            };
          });
          expect(scrolled.scrollTop, "The mobile scroll area must reach its end").toBeGreaterThanOrEqual(scrolled.maxScrollTop - 1);
          expect(scrolled.previewTop, "The Preview must become visible after scrolling").toBeLessThan(scrolled.footerTop);
          expect(scrolled.previewBottom, "The bottom of the Preview pane must be reachable above the footer")
            .toBeLessThanOrEqual(scrolled.footerTop + 1);
        }
        const dimensions = await page.evaluate(() => ({
          viewport: window.innerWidth,
          document: document.documentElement.scrollWidth
        }));
        expect(dimensions.document, "Unexpected page-level horizontal overflow at " + viewport.name)
          .toBeLessThanOrEqual(dimensions.viewport + 1);
        await page.screenshot({ path: testInfo.outputPath(target.toLowerCase() + "-" + viewport.name + ".png"), fullPage: true });
      });
    }
    test("RSP-009: Settings controls remain reachable on a narrow viewport", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.getByRole("button", { name: "Settings" }).click();
      await expect(page.locator("#settingsView")).toBeVisible();
      await expect(page.locator("#editorSettingLineWrapping")).toBeVisible();
      await expect(page.locator("#editorSettingTabSize")).toBeVisible();
      await expect(page.locator("#editorSettingIndentUnit")).toBeVisible();
      await expect(page.locator("#editorSettingTheme")).toBeVisible();
    });
  });
}