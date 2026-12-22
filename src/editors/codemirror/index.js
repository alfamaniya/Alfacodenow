import { EditorView, basicSetup } from "codemirror";
import { undo, redo, undoDepth, redoDepth, isolateHistory } from "@codemirror/commands";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";
import { openSearchPanel, closeSearchPanel, searchPanelOpen, search } from "@codemirror/search";
import { createSyntaxDiagnostics } from "./diagnostics.mjs";
import { createStyleDiagnostics } from "./style-diagnostics.mjs";
import { formatDocument as formatDocumentOperation } from "./formatter.mjs";
import { htmlCompletionExtension } from "./completions/html.mjs";
import { cssCompletionExtension } from "./completions/css.mjs";
import { javascriptCompletionExtension } from "./completions/javascript.mjs";

const languages = {
  html: [html(), htmlCompletionExtension],
  css: [css(), cssCompletionExtension],
  js: [javascript(), javascriptCompletionExtension]
};

export { undo, redo, undoDepth, redoDepth, isolateHistory, openSearchPanel, closeSearchPanel, searchPanelOpen };

export { formatDocumentOperation as formatDocument };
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
