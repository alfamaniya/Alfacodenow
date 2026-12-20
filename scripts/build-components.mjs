#!/usr/bin/env node
/**
 * Build the runnable root page from complete HTML component source documents.
 * The component source remains standalone; its marked CSS and root element
 * are merged into the existing index.html without runtime network requests.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mainPath = resolve(root, "index.html");
const footerPath = resolve(root, "src/footer/index.html");

const main = readFileSync(mainPath, "utf8");
const source = readFileSync(footerPath, "utf8");

const styleOpen = '<style data-component-styles="footer">';
const styleClose = "</style>";
const styleStartAt = source.indexOf(styleOpen);
const styleEndAt = styleStartAt < 0 ? -1 : source.indexOf(styleClose, styleStartAt + styleOpen.length);
const footerOpen = '<footer class="footer" data-component-root="footer">';
const footerStartAt = source.indexOf(footerOpen);
const footerCloseAt = footerStartAt < 0 ? -1 : source.indexOf("</footer>", footerStartAt);
if (styleStartAt < 0 || styleEndAt < 0 || footerStartAt < 0 || footerCloseAt < 0) {
  throw new Error("Footer component source is missing its marked stylesheet or root element.");
}

const css = source.slice(styleStartAt + styleOpen.length, styleEndAt).trim();
const footerMarkup = source.slice(footerStartAt, footerCloseAt + "</footer>".length)
  .replace(' data-component-root="footer"', "");

const start = "<!-- ==================== 6. FOOTER: START ==================== -->";
const end = "<!-- ==================== 6. FOOTER: END ==================== -->";
const startAt = main.indexOf(start);
const endAt = main.indexOf(end);
if (startAt < 0 || endAt < startAt) {
  throw new Error("Footer insertion markers were not found in index.html.");
}

const cssStart = "/* COMPONENT: FOOTER: START */";
const cssEnd = "/* COMPONENT: FOOTER: END */";
const existingCssStart = main.indexOf(cssStart);
const existingCssEnd = main.indexOf(cssEnd);
const cssBlock = cssStart + "\n" + css + "\n" + cssEnd;
let output = main;

if (existingCssStart >= 0 && existingCssEnd > existingCssStart) {
  output = output.slice(0, existingCssStart) + cssBlock +
    output.slice(existingCssEnd + cssEnd.length);
} else {
  const styleEnd = output.lastIndexOf("</style>");
  if (styleEnd < 0) throw new Error("Main stylesheet closing tag was not found.");
  output = output.slice(0, styleEnd) + "\n\n  " + cssBlock + "\n" + output.slice(styleEnd);
}

const currentStart = output.indexOf(start);
const currentEnd = output.indexOf(end);
if (currentStart < 0 || currentEnd < currentStart) {
  throw new Error("Footer insertion markers were lost while updating the stylesheet.");
}
output = output.slice(0, currentStart + start.length) + "\n  " + footerMarkup + "\n  " +
  output.slice(currentEnd);

if ((output.match(/<footer\\b/g) || []).length !== 1) {
  throw new Error("Build validation failed: expected exactly one footer element.");
}

writeFileSync(mainPath, output, "utf8");
process.stdout.write("Built index.html from src/footer/index.html\n");
