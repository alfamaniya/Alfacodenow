#!/usr/bin/env node
/**
 * Build the runnable root page from complete HTML component source documents.
 * The component source remains a standalone HTML document; only its marked
 * component stylesheet and root element are merged into index.html.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mainPath = resolve(root, "index.html");
const footerPath = resolve(root, "src/footer/index.html");

const main = readFileSync(mainPath, "utf8");
const source = readFileSync(footerPath, "utf8");
const styleMatch = source.match(/<style data-component-styles="footer">([\\s\\S]*?)<\\/style>/i);
const footerMatch = source.match(/<footer\\b[^>]*data-component-root="footer"[^>]*>[\\s\\S]*?<\\/footer>/i);
if (!styleMatch || !footerMatch) {
  throw new Error("Footer component source is missing its marked stylesheet or root element.");
}

const start = "<!-- ==================== 6. FOOTER: START ==================== -->";
const end = "<!-- ==================== 6. FOOTER: END ==================== -->";
const startAt = main.indexOf(start);
const endAt = main.indexOf(end);
if (startAt < 0 || endAt < startAt) {
  throw new Error("Footer insertion markers were not found in index.html.");
}

const cssStart = "/* COMPONENT: FOOTER: START */";
const cssEnd = "/* COMPONENT: FOOTER: END */";
const cssBlock = cssStart + "\\n" + styleMatch[1].trim() + "\\n" + cssEnd;
const existingCss = new RegExp("/\\\\* COMPONENT: FOOTER: START \\\\*/[\\\\s\\\\S]*?/\\\\* COMPONENT: FOOTER: END \\\\*/");
let output = main;
if (existingCss.test(output)) output = output.replace(existingCss, cssBlock);
else {
  const styleEnd = output.lastIndexOf("</style>");
  if (styleEnd < 0) throw new Error("Main stylesheet closing tag was not found.");
  output = output.slice(0, styleEnd) + "\\n\\n  " + cssBlock + "\\n" + output.slice(styleEnd);
}

const footerMarkup = footerMatch[0].replace(' data-component-root="footer"', "");
output = output.slice(0, output.indexOf(start) + start.length) +
  "\\n  " + footerMarkup + "\\n  " +
  output.slice(output.indexOf(end));

writeFileSync(mainPath, output, "utf8");
process.stdout.write("Built index.html from src/footer/index.html\\n");
