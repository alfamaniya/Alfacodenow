import * as prettier from "prettier/standalone.mjs";
import * as htmlPlugin from "prettier/plugins/html.mjs";
import * as postcssPlugin from "prettier/plugins/postcss.mjs";
import * as babelPlugin from "prettier/plugins/babel.mjs";
import * as estreePlugin from "prettier/plugins/estree.mjs";

const PARSERS = Object.freeze({
  html: "html",
  css: "css",
  js: "babel"
});

const PLUGINS = Object.freeze([
  htmlPlugin,
  postcssPlugin,
  babelPlugin,
  estreePlugin
]);

export async function formatDocumentText(source, language) {
  if (typeof source !== "string") {
    throw new TypeError("Document source must be a string.");
  }

  const parser = PARSERS[language];
  if (!parser) {
    throw new TypeError("Unsupported document language: " + language);
  }

  if (!source.trim()) return source;

  const formatted = await prettier.format(source, {
    parser,
    plugins: PLUGINS,
    tabWidth: 2,
    useTabs: false,
    printWidth: 80,
    semi: true,
    singleQuote: false,
    trailingComma: "all",
    bracketSpacing: true,
    endOfLine: "lf"
  });

  if (typeof formatted !== "string") {
    throw new Error("The formatter returned an invalid result.");
  }

  return formatted;
}
