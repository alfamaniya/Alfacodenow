import { expandAbbreviation, emmetConfig } from "@emmetio/codemirror6-plugin";
import { cssLanguage } from "@codemirror/lang-css";
import { htmlLanguage } from "@codemirror/lang-html";
import { javascriptLanguage } from "@codemirror/lang-javascript";
import { syntaxTree } from "@codemirror/language";
import { keymap } from "@codemirror/view";

export const EMMET_EXPANSION_KEY = "Mod-Alt-e";

const htmlExcludedNodes = new Set([
  "Comment",
  "AttributeName",
  "AttributeValue",
  "TagName",
  "OpenTag",
  "CloseTag"
]);
const cssExcludedNodes = new Set(["Comment", "String", "StringLiteral"]);

function nodeNamesAt(state, position) {
  const names = new Set();
  let node = syntaxTree(state).resolveInner(position, -1);
  while (node) {
    names.add(node.name);
    node = node.parent;
  }
  return names;
}

function isAllowedContext(state, position, language) {
  const names = nodeNamesAt(state, position);
  if (language === "css") {
    return cssLanguage.isActiveAt(state, position)
      && ![...cssExcludedNodes].some(name => names.has(name));
  }

  if (language !== "html" || javascriptLanguage.isActiveAt(state, position)) {
    return false;
  }

  const htmlActive = htmlLanguage.isActiveAt(state, position);
  const cssActive = cssLanguage.isActiveAt(state, position);
  if (!htmlActive && !cssActive) return false;

  return ![...htmlExcludedNodes, ...cssExcludedNodes].some(name => names.has(name));
}

export function createEmmetExpansionCommand(language) {
  if (language !== "html" && language !== "css") {
    return () => false;
  }

  return ({ state, dispatch }) => {
    const selection = state.selection.main;
    if (!selection.empty || !isAllowedContext(state, selection.head, language)) {
      return false;
    }

    return expandAbbreviation({ state, dispatch });
  };
}

export function createEmmetExtensions(language) {
  if (language !== "html" && language !== "css") return [];

  const syntax = language === "css" ? "css" : "html";
  return [
    emmetConfig.of({
      syntax,
      mark: false,
      previewEnabled: false,
      markTagPairs: false,
      autoRenameTags: false,
      autocompleteTab: false
    }),
    keymap.of([{
      key: EMMET_EXPANSION_KEY,
      run: createEmmetExpansionCommand(language)
    }])
  ];
}
