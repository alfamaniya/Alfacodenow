import { javascriptLanguage } from "@codemirror/lang-javascript";
import { ifNotIn, snippetCompletion } from "@codemirror/autocomplete";
import { createSnippetSource } from "./snippets.mjs";

export const javascriptSnippets = Object.freeze([
  {
    label: "dom-ready",
    detail: "Run code after the document has been parsed",
    template: 'document.addEventListener("DOMContentLoaded", () => {\\n\\t${0}\\n});'
  },
  {
    label: "event-listener",
    detail: "Register a DOM event listener",
    template: '${1:element}.addEventListener("${2:click}", (event) => {\\n\\t${0}\\n});'
  },
  {
    label: "query-selector",
    detail: "Select the first matching DOM element",
    template: 'const ${1:element} = document.querySelector("${2:.selector}");${0}'
  },
  {
    label: "fetch-json",
    detail: "Fetch and parse a JSON response with error handling",
    template: 'async function ${1:loadData}(${2:url}) {\\n\\tconst response = await fetch(url);\\n\\tif (!response.ok) throw new Error(`Request failed: ${"$"}{response.status}`);\\n\\treturn response.json();\\n}${0}'
  },
  {
    label: "try-catch",
    detail: "Try/catch error handling block",
    template: 'try {\\n\\t${0}\\n} catch (error) {\\n\\tconsole.error(error);\\n}'
  }
]);

const snippetSource = createSnippetSource(
  javascriptSnippets,
  ["String", "BlockComment", "LineComment"]
);

const browserApi = Object.freeze({
  window: [
    { label: "document", detail: "Current page Document", type: "property" },
    { label: "location", detail: "Current URL and navigation", type: "property" },
    { label: "navigator", detail: "Browser and device capabilities", type: "property" },
    { label: "localStorage", detail: "Persistent origin storage", type: "property" },
    { label: "sessionStorage", detail: "Per-tab origin storage", type: "property" },
    { label: "fetch", detail: "Make an HTTP request", type: "function" },
    { label: "setTimeout", detail: "Schedule a callback", type: "function" },
    { label: "requestAnimationFrame", detail: "Schedule work before repaint", type: "function" },
    { label: "matchMedia", detail: "Query a media condition", type: "function" }
  ],
  document: [
    snippetCompletion('querySelector("${1:.selector}")', {
      label: "querySelector", detail: "Find the first matching element", type: "function", section: "Browser APIs", boost: 30
    }),
    snippetCompletion('querySelectorAll("${1:.selector}")', {
      label: "querySelectorAll", detail: "Find all matching elements", type: "function", section: "Browser APIs", boost: 30
    }),
    snippetCompletion('getElementById("${1:elementId}")', {
      label: "getElementById", detail: "Find an element by ID", type: "function", section: "Browser APIs", boost: 30
    }),
    snippetCompletion('createElement("${1:div}")', {
      label: "createElement", detail: "Create a DOM element", type: "function", section: "Browser APIs", boost: 30
    }),
    snippetCompletion('addEventListener("${1:DOMContentLoaded}", (event) => {\\n\\t${0}\\n});', {
      label: "addEventListener", detail: "Listen for a document event", type: "function", section: "Browser APIs", boost: 30
    }),
    { label: "body", detail: "Document body element", type: "property", section: "Browser APIs" },
    { label: "head", detail: "Document head element", type: "property", section: "Browser APIs" },
    { label: "documentElement", detail: "Root HTML element", type: "property", section: "Browser APIs" }
  ],
  navigator: [
    { label: "userAgent", detail: "Browser identification string", type: "property" },
    { label: "language", detail: "Preferred browser language", type: "property" },
    { label: "onLine", detail: "Browser network connectivity hint", type: "property" },
    { label: "clipboard", detail: "Clipboard API", type: "property" },
    { label: "geolocation", detail: "Geolocation API", type: "property" },
    { label: "mediaDevices", detail: "Media device APIs", type: "property" }
  ],
  console: [
    "log", "info", "warn", "error", "table", "group", "groupEnd", "time", "timeEnd"
  ].map(label => ({ label, detail: "Console method", type: "function" })),
  localStorage: [
    "getItem", "setItem", "removeItem", "clear", "key"
  ].map(label => ({ label, detail: "Web Storage method", type: "function" })),
  sessionStorage: [
    "getItem", "setItem", "removeItem", "clear", "key"
  ].map(label => ({ label, detail: "Web Storage method", type: "function" })),
  location: [
    "href", "pathname", "search", "hash", "assign", "replace", "reload"
  ].map(label => ({ label, detail: "Location property or method", type: "property" })),
  history: [
    "back", "forward", "go", "pushState", "replaceState", "state", "length"
  ].map(label => ({ label, detail: "History API member", type: "function" })),
  performance: [
    "now", "mark", "measure", "getEntriesByType"
  ].map(label => ({ label, detail: "Performance API method", type: "function" }))
});

export function browserApiCompletionSource(context) {
  if (context.tokenBefore(["String", "BlockComment", "LineComment"])) return null;

  const line = context.state.doc.lineAt(context.pos);
  const before = line.text.slice(0, context.pos - line.from);
  const match = /(?:^|[^\\w$.])(window|document|navigator|console|localStorage|sessionStorage|location|history|performance)\\.([A-Za-z_$][\\w$]*)?$/.exec(before);
  if (!match) return null;

  const receiver = match[1];
  const typed = match[2] || "";
  const from = context.pos - typed.length;
  const options = browserApi[receiver];
  if (!options) return null;

  return {
    from,
    options,
    validFor: /^[\\w$]*$/
  };
}

const safeBrowserApiSource = ifNotIn(
  ["String", "BlockComment", "LineComment"],
  browserApiCompletionSource
);

export const javascriptCompletionSource = (context) =>
  safeBrowserApiSource(context) || snippetSource(context);

export const javascriptCompletionExtension = javascriptLanguage.data.of({
  autocomplete: javascriptCompletionSource
});

export { browserApi };
