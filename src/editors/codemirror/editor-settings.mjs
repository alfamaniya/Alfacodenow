import { EditorView } from "codemirror";
import { EditorState, Compartment } from "@codemirror/state";
import { indentUnit } from "@codemirror/language";

export const DEFAULT_EDITOR_SETTINGS = Object.freeze({
  lineWrapping: false,
  tabSize: 4,
  indentUnit: "  ",
  theme: "dark"
});

const TAB_SIZES = [2, 4, 8];
const INDENT_UNITS = ["  ", "    ", "\t"];
const THEMES = ["dark", "light"];

export function normalizeEditorSettings(value) {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  return {
    lineWrapping: typeof source.lineWrapping === "boolean"
      ? source.lineWrapping
      : DEFAULT_EDITOR_SETTINGS.lineWrapping,
    tabSize: TAB_SIZES.includes(source.tabSize) ? source.tabSize : DEFAULT_EDITOR_SETTINGS.tabSize,
    indentUnit: INDENT_UNITS.includes(source.indentUnit) ? source.indentUnit : DEFAULT_EDITOR_SETTINGS.indentUnit,
    theme: THEMES.includes(source.theme) ? source.theme : DEFAULT_EDITOR_SETTINGS.theme
  };
}

export function createEditorSettingsCompartments(settings, lightTheme, darkTheme) {
  const normalized = normalizeEditorSettings(settings);
  const compartments = {
    lineWrapping: new Compartment(),
    tabSize: new Compartment(),
    indentUnit: new Compartment(),
    theme: new Compartment()
  };
  return {
    compartments,
    extensions: [
      compartments.lineWrapping.of(normalized.lineWrapping ? EditorView.lineWrapping : []),
      compartments.tabSize.of(EditorState.tabSize.of(normalized.tabSize)),
      compartments.indentUnit.of(indentUnit.of(normalized.indentUnit)),
      compartments.theme.of(normalized.theme === "light" ? lightTheme : darkTheme)
    ]
  };
}

export function editorSettingsEffects(compartments, settings, lightTheme, darkTheme) {
  const normalized = normalizeEditorSettings(settings);
  return [
    compartments.lineWrapping.reconfigure(normalized.lineWrapping ? EditorView.lineWrapping : []),
    compartments.tabSize.reconfigure(EditorState.tabSize.of(normalized.tabSize)),
    compartments.indentUnit.reconfigure(indentUnit.of(normalized.indentUnit)),
    compartments.theme.reconfigure(normalized.theme === "light" ? lightTheme : darkTheme)
  ];
}
