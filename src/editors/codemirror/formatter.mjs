import * as prettier from "prettier/standalone.mjs";
import { isolateHistory } from "@codemirror/commands";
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

export async function formatDocument(view, language) {
  if (!view || !view.state || typeof view.dispatch !== "function") {
    throw new TypeError("A valid CodeMirror editor view is required.");
  }

  const original = view.state.doc.toString();
  const formatted = await formatDocumentText(original, language);
  if (formatted === original) return false;

  let from = 0;
  const sharedLength = Math.min(original.length, formatted.length);
  while (from < sharedLength && original.charCodeAt(from) === formatted.charCodeAt(from)) {
    from += 1;
  }

  let originalTo = original.length;
  let formattedTo = formatted.length;
  while (originalTo > from && formattedTo > from &&
      original.charCodeAt(originalTo - 1) === formatted.charCodeAt(formattedTo - 1)) {
    originalTo -= 1;
    formattedTo -= 1;
  }

  if (from > 0 && from < original.length &&
      original.charCodeAt(from - 1) >= 0xD800 && original.charCodeAt(from - 1) <= 0xDBFF &&
      original.charCodeAt(from) >= 0xDC00 && original.charCodeAt(from) <= 0xDFFF) {
    from -= 1;
  }
  if (originalTo > 0 && originalTo < original.length &&
      original.charCodeAt(originalTo - 1) >= 0xD800 && original.charCodeAt(originalTo - 1) <= 0xDBFF &&
      original.charCodeAt(originalTo) >= 0xDC00 && original.charCodeAt(originalTo) <= 0xDFFF) {
    originalTo += 1;
    formattedTo += 1;
  }

  const changes = {
    from,
    to: originalTo,
    insert: formatted.slice(from, formattedTo)
  };
  const transaction = view.state.update({ changes });
  const mappedSelection = view.state.selection.map(transaction.changes);
  view.dispatch({
    changes,
    selection: mappedSelection,
    annotations: isolateHistory.of("full")
  });
  return true;
}
