import { htmlLanguage } from "@codemirror/lang-html";
import { cssLanguage } from "@codemirror/lang-css";
import { javascriptLanguage } from "@codemirror/lang-javascript";
import { ensureSyntaxTree, syntaxTree } from "@codemirror/language";
import { createSnippetSource } from "./snippets.mjs";

export const htmlSnippets = Object.freeze([
  {
    label: "html5",
    detail: "HTML5 document with responsive metadata and local assets",
    template: '<!doctype html>\\n<html lang="${1:en}">\\n<head>\\n\\t<meta charset="${2:UTF-8}">\\n\\t<meta name="viewport" content="width=device-width, initial-scale=1.0">\\n\\t<title>${3:Document}</title>\\n\\t<link rel="stylesheet" href="${4:styles.css}">\\n</head>\\n<body>\\n\\t${0}\\n\\t<script src="${5:script.js}" defer></script>\\n</body>\\n</html>'
  },
  {
    label: "form",
    detail: "Accessible label, input, and submit button",
    template: '<form action="${1:#}" method="${2:post}">\\n\\t<label for="${3:field}">${4:Label}</label>\\n\\t<input id="${3}" name="${3}" type="${5:text}">\\n\\t<button type="submit">${6:Submit}</button>\\n</form>${0}'
  },
  {
    label: "button",
    detail: "Button with an explicit type",
    template: '<button type="${1:button}">${2:Click me}</button>${0}'
  },
  {
    label: "image",
    detail: "Responsive image with alternative text",
    template: '<img src="${1:image.webp}" alt="${2:Description}" loading="lazy">${0}'
  },
  {
    label: "link-css",
    detail: "Link a local CSS stylesheet",
    template: '<link rel="stylesheet" href="${1:styles.css}">${0}'
  },
  {
    label: "script-js",
    detail: "Load a local JavaScript file after HTML parsing",
    template: '<script src="${1:script.js}" defer></script>${0}'
  }
]);

const excludedNodes = new Set([
  "Comment",
  "AttributeValue",
  "AttributeName",
  "TagName",
  "OpenTag",
  "CloseTag"
]);
const snippetSource = createSnippetSource(htmlSnippets);

export const htmlSnippetSource = (context) => {
  const { state, pos } = context;
  if (
    !htmlLanguage.isActiveAt(state, pos) ||
    cssLanguage.isActiveAt(state, pos) ||
    javascriptLanguage.isActiveAt(state, pos)
  ) return null;

  // Completion can be requested immediately after an editor transaction.
  // Ensure the HTML parser has caught up before applying context exclusions.
  const tree = ensureSyntaxTree(state, pos, 100) || syntaxTree(state);
  let node = tree.resolveInner(pos, -1);
  while (node) {
    if (excludedNodes.has(node.name)) return null;
    node = node.parent;
  }

  return snippetSource(context);
};

export const htmlCompletionExtension = htmlLanguage.data.of({
  autocomplete: htmlSnippetSource
});
