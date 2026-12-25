import { EditorView, basicSetup } from "codemirror";
import { EditorState } from "@codemirror/state";
import { undo, redo, undoDepth, redoDepth, isolateHistory } from "@codemirror/commands";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";
import { lightSyntaxHighlighting } from "./light-syntax-theme.mjs";
import { openSearchPanel, closeSearchPanel, searchPanelOpen, search } from "@codemirror/search";
import { createSyntaxDiagnostics } from "./diagnostics.mjs";
import { createStyleDiagnostics } from "./style-diagnostics.mjs";
import { formatDocument as formatDocumentOperation } from "./formatter.mjs";
import { htmlCompletionExtension } from "./completions/html.mjs";
import { cssCompletionExtension } from "./completions/css.mjs";
import { javascriptCompletionExtension } from "./completions/javascript.mjs";
import { createEmmetExtensions } from "./emmet.mjs";
import { createCssColorPicker, createHtmlColorPicker } from "./color-picker.mjs";
import {
  DEFAULT_EDITOR_SETTINGS,
  normalizeEditorSettings,
  createEditorSettingsCompartments,
  editorSettingsEffects
} from "./editor-settings.mjs";

const languages = {
  html: [html(), htmlCompletionExtension, ...createEmmetExtensions("html"), createHtmlColorPicker()],
  css: [css(), cssCompletionExtension, ...createEmmetExtensions("css"), createCssColorPicker()],
  js: [javascript(), javascriptCompletionExtension]
};

const lightTheme = [EditorView.theme({
  "&": { backgroundColor: "var(--c-editor-light-bg)", color: "var(--c-editor-light-text)" },
  ".cm-content": { caretColor: "var(--c-editor-light-text)" },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--c-editor-light-text)" },
  ".cm-gutters": {
    backgroundColor: "var(--c-editor-light-gutter)",
    color: "var(--c-editor-light-muted)",
    borderRight: "1px solid var(--c-editor-light-border)"
  },
  ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "var(--c-editor-light-active)" },
  ".cm-selectionBackground, ::selection": { backgroundColor: "var(--c-editor-light-selection)" },
  "&.cm-focused .cm-selectionBackground": { backgroundColor: "var(--c-editor-light-selection)" },
  ".cm-panels": { backgroundColor: "var(--c-panel)", color: "var(--c-text)" },
  ".cm-panels.cm-panels-top": { borderBottom: "1px solid var(--c-border)" },
  ".cm-panels.cm-panels-bottom": { borderTop: "1px solid var(--c-border)" },
  ".cm-tooltip": { backgroundColor: "var(--c-panel)", color: "var(--c-text)", border: "1px solid var(--c-border)" },
  ".cm-tooltip.cm-tooltip-autocomplete": { backgroundColor: "var(--c-panel)", color: "var(--c-text)" },
  ".cm-tooltip-autocomplete ul li[aria-selected]": { backgroundColor: "var(--c-tint-14)", color: "var(--c-text)" },
  ".cm-searchMatch": { backgroundColor: "var(--c-editor-light-selection)" },
  ".cm-searchMatch.cm-searchMatch-selected": { backgroundColor: "var(--c-turquoise)" },
  ".cm-button": { backgroundColor: "var(--c-panel-deep)", color: "var(--c-text)", border: "1px solid var(--c-border)" },
  ".cm-textfield": { backgroundColor: "var(--c-textarea)", color: "var(--c-text)", border: "1px solid var(--c-border)" }
}, { dark: false }), lightSyntaxHighlighting];

const viewSettings = new WeakMap();

export { undo, redo, undoDepth, redoDepth, isolateHistory, openSearchPanel, closeSearchPanel, searchPanelOpen };
export { DEFAULT_EDITOR_SETTINGS, normalizeEditorSettings };

export { formatDocumentOperation as formatDocument };

export function create(parent, language, value, onChange, settings) {
  const configured = createEditorSettingsCompartments(
    settings || DEFAULT_EDITOR_SETTINGS,
    lightTheme,
    oneDark
  );
  const view = new EditorView({
    parent,
    doc: value || "",
    extensions: [
      basicSetup,
      search({ top: true }),
      languages[language],
      createSyntaxDiagnostics(language),
      createStyleDiagnostics(language),
      configured.extensions,
      EditorView.updateListener.of(function (update) {
        if (update.docChanged) onChange(update.state.doc.toString());
      })
    ]
  });
  viewSettings.set(view, configured.compartments);
  return view;
}

export function applySettings(view, settings) {
  const compartments = viewSettings.get(view);
  if (!compartments || !view || view.destroyed) return false;
  view.dispatch({
    effects: editorSettingsEffects(compartments, settings, lightTheme, oneDark)
  });
  return true;
}
