import { EditorView, basicSetup } from "codemirror";
import { undo, redo, undoDepth, redoDepth, isolateHistory } from "@codemirror/commands";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";
import { openSearchPanel, closeSearchPanel, searchPanelOpen, search } from "@codemirror/search";
import { createSyntaxDiagnostics } from "./diagnostics.mjs";
import { createStyleDiagnostics } from "./style-diagnostics.mjs";
import { formatDocumentText } from "./formatter.mjs";

const languages = {
  html: html(),
  css: css(),
  js: javascript()
};

export { undo, redo, undoDepth, redoDepth, isolateHistory, openSearchPanel, closeSearchPanel, searchPanelOpen };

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

  // Keep the replacement range outside UTF-16 surrogate pairs.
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
  const mappedSelection = view.state.selection.map(view.state.update({ changes }).changes);
  view.dispatch({
    changes,
    selection: mappedSelection,
    annotations: isolateHistory.of("full")
  });
  return true;
}


export function create(parent, language, value, onChange) {
  return new EditorView({
    parent,
    doc: value || "",
    extensions: [
      basicSetup,
      search({ top: true }),
      languages[language],
      createSyntaxDiagnostics(language),
      createStyleDiagnostics(language),
      oneDark,
      EditorView.updateListener.of(function (update) {
        if (update.docChanged) onChange(update.state.doc.toString());
      })
    ]
  });
}
