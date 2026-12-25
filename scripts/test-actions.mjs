import assert from "node:assert/strict";
import "./test-css-color-picker.mjs";
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { runInNewContext } from "node:vm";
import { collectParserDiagnostics } from "../src/editors/codemirror/diagnostics.mjs";
import { collectStyleDiagnostics } from "../src/editors/codemirror/style-diagnostics.mjs";
import { EditorState, EditorSelection } from "@codemirror/state";
import { EditorView } from "codemirror";
import { LIGHT_SYNTAX_COLORS } from "../src/editors/codemirror/light-syntax-theme.mjs";
import { indentUnit, syntaxTree } from "@codemirror/language";
import { DEFAULT_EDITOR_SETTINGS, normalizeEditorSettings, createEditorSettingsCompartments, editorSettingsEffects } from "../src/editors/codemirror/editor-settings.mjs";
import { history, undo, undoDepth } from "@codemirror/commands";
import { formatDocument, formatDocumentText } from "../src/editors/codemirror/formatter.mjs";
import { CompletionContext, hasNextSnippetField, hasPrevSnippetField, nextSnippetField, prevSnippetField } from "@codemirror/autocomplete";
import { html, htmlLanguage } from "@codemirror/lang-html";
import { css, cssLanguage } from "@codemirror/lang-css";
import { javascript, javascriptLanguage } from "@codemirror/lang-javascript";
import { createEmmetExpansionCommand, createEmmetExtensions, EMMET_EXPANSION_KEY } from "../src/editors/codemirror/emmet.mjs";
import { htmlCompletionExtension, htmlSnippetSource, htmlSnippets } from "../src/editors/codemirror/completions/html.mjs";
import { cssCompletionExtension, cssSnippetSource, cssSnippets } from "../src/editors/codemirror/completions/css.mjs";
import { browserApi, browserApiCompletionSource, javascriptCompletionExtension, javascriptCompletionSource, javascriptSnippets } from "../src/editors/codemirror/completions/javascript.mjs";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");

function makeEmmetView(language, source, cursor = source.length, selection = null) {
  const languageExtension = language === "html" ? html() : css();
  const view = {
    state: EditorState.create({
      doc: source,
      selection: selection || EditorSelection.cursor(cursor),
      extensions: [history(), languageExtension, ...createEmmetExtensions(language)]
    }),
    dispatch(spec) {
      view.state = view.state.update(spec).state;
    }
  };
  return view;
}

const htmlAbbreviation = "ul>li*3";
const htmlEmmetView = makeEmmetView("html", htmlAbbreviation);
assert.equal(createEmmetExpansionCommand("html")({
  state: htmlEmmetView.state,
  dispatch: transaction => htmlEmmetView.dispatch(transaction)
}), true, "HTML Emmet abbreviation must expand on explicit command.");
assert.match(htmlEmmetView.state.doc.toString(), /<ul>[\s\\S]*<li><\/li>[\s\\S]*<li><\/li>[\s\\S]*<li><\/li>[\s\\S]*<\/ul>/);
assert.equal(undoDepth(htmlEmmetView.state), 1, "Emmet expansion must be one history operation.");
assert.equal(undo(htmlEmmetView), true);
assert.equal(htmlEmmetView.state.doc.toString(), htmlAbbreviation,
  "One Undo must restore the exact HTML abbreviation.");

const htmlStructureAbbreviation = "main#app.container>h1.title+p.note";
const htmlStructureView = makeEmmetView("html", htmlStructureAbbreviation);
assert.equal(createEmmetExpansionCommand("html")({
  state: htmlStructureView.state,
  dispatch: transaction => htmlStructureView.dispatch(transaction)
}), true);
assert.match(htmlStructureView.state.doc.toString(), /id="app"/);
assert.match(htmlStructureView.state.doc.toString(), /class="container"/);
assert.match(htmlStructureView.state.doc.toString(), /<h1 class="title"><\/h1>/);
assert.match(htmlStructureView.state.doc.toString(), /<p class="note"><\/p>/);

const emmetSnippetView = makeEmmetView("html", "a");
assert.equal(createEmmetExpansionCommand("html")({
  state: emmetSnippetView.state,
  dispatch: transaction => emmetSnippetView.dispatch(transaction)
}), true);
assert.ok(hasNextSnippetField(emmetSnippetView.state),
  "Emmet-generated fields must use CodeMirror snippet navigation when the expansion includes placeholders.");
const emmetFirstField = emmetSnippetView.state.selection.main.head;
assert.equal(nextSnippetField(emmetSnippetView), true);
assert.notEqual(emmetSnippetView.state.selection.main.head, emmetFirstField,
  "Tab placeholder navigation must remain available after Emmet expansion.");

const cssAbbreviation = ".card {\n  m10\n}";
const cssEmmetView = makeEmmetView("css", cssAbbreviation, cssAbbreviation.indexOf("m10") + 3);
assert.equal(createEmmetExpansionCommand("css")({
  state: cssEmmetView.state,
  dispatch: transaction => cssEmmetView.dispatch(transaction)
}), true, "CSS Emmet abbreviation must expand on explicit command.");
assert.match(cssEmmetView.state.doc.toString(), /margin:\s*10px;/);

for (const [language, source, cursor] of [
  ["html", "<!-- ul>li*3 -->", "<!-- ul>li*3".length],
  ["html", '<div title="ul>li*3"></div>', '<div title="ul>li*3'.length],
  ["html", "<script>ul>li*3</script>", "<script>ul>li*3".length],
  ["css", "/* m10 */", "/* m10".length],
  ["css", '.card { content: "m10"; }', '.card { content: "m10'.length]
]) {
  const view = makeEmmetView(language, source, cursor);
  const changed = createEmmetExpansionCommand(language)({
    state: view.state,
    dispatch: transaction => view.dispatch(transaction)
  });
  const names = [];
  let node = syntaxTree(view.state).resolveInner(cursor, -1);
  while (node) { names.push(node.name); node = node.parent; }
  assert.equal(changed, false, "Emmet must not expand in restricted context: " + JSON.stringify({ language, source, names }));
  assert.equal(view.state.doc.toString(), source);
}

const selectedHtml = makeEmmetView(
  "html",
  "ul>li",
  0,
  EditorSelection.range(0, "ul>li".length)
);
assert.equal(createEmmetExpansionCommand("html")({
  state: selectedHtml.state,
  dispatch: transaction => selectedHtml.dispatch(transaction)
}), false, "Emmet must not replace a non-empty selection implicitly.");
assert.equal(selectedHtml.state.doc.toString(), "ul>li");

assert.deepEqual(createEmmetExtensions("js"), [],
  "The JavaScript editor must not receive Emmet extensions.");
assert.equal(createEmmetExpansionCommand("js")({
  state: EditorState.create({ doc: "div" }),
  dispatch() {}
}), false);
assert.equal(EMMET_EXPANSION_KEY, "Mod-Alt-e");
const emmetModuleSource = read("../src/editors/codemirror/emmet.mjs");
assert.equal(createEmmetExtensions("html").length, 2);
assert.equal(createEmmetExtensions("css").length, 2);
assert.ok(emmetModuleSource.includes('export const EMMET_EXPANSION_KEY = "Mod-Alt-e"'));
assert.ok(emmetModuleSource.includes("keymap.of"));
assert.ok(emmetModuleSource.includes("key: EMMET_EXPANSION_KEY"));
assert.ok(!emmetModuleSource.includes('key: "Tab"') && !emmetModuleSource.includes('key: "Shift-Tab"'),
  "Emmet must not override snippet placeholder or ordinary Tab behavior.");




const defaultEditorSettings = normalizeEditorSettings({});
assert.deepEqual(defaultEditorSettings, {
  lineWrapping: false,
  tabSize: 4,
  indentUnit: "  ",
  theme: "dark"
}, "Editor settings must have stable defaults.");
assert.deepEqual(normalizeEditorSettings({
  lineWrapping: "yes",
  tabSize: 99,
  indentUnit: "invalid",
  theme: "system"
}), DEFAULT_EDITOR_SETTINGS, "Invalid stored editor preferences must safely fall back to defaults.");
assert.deepEqual(normalizeEditorSettings({
  lineWrapping: true,
  tabSize: 2,
  indentUnit: "\t",
  theme: "light"
}), {
  lineWrapping: true,
  tabSize: 2,
  indentUnit: "\t",
  theme: "light"
}, "Valid global settings must be retained.");

const testDarkTheme = EditorView.theme({ "&": { color: "#111111" } });
const settingsCompartments = createEditorSettingsCompartments(
  DEFAULT_EDITOR_SETTINGS,
  [],
  testDarkTheme
);
let settingsState = EditorState.create({
  doc: "const value = 1;\n",
  extensions: settingsCompartments.extensions
});
assert.equal(settingsState.facet(EditorState.tabSize), 4);
assert.equal(settingsCompartments.compartments.theme.get(settingsState), testDarkTheme,
  "The default Dark theme must continue using the existing dark-theme extension.");
assert.equal(settingsState.facet(indentUnit), "  ");
assert.deepEqual(settingsCompartments.compartments.lineWrapping.get(settingsState), [],
  "Line wrapping is disabled by default.");
const updatedEditorSettings = {
  lineWrapping: true,
  tabSize: 2,
  indentUnit: "\t",
  theme: "light"
};
const testLightTheme = EditorView.theme({ "&": { color: "var(--c-editor-light-text)" } });
settingsState = settingsState.update({
  effects: editorSettingsEffects(
    settingsCompartments.compartments,
    updatedEditorSettings,
    testLightTheme,
    []
  )
}).state;
assert.equal(settingsState.facet(EditorState.tabSize), 2,
  "Tab Size must update the visual tab-stop facet.");
assert.equal(settingsState.facet(indentUnit), "\t",
  "Indent Unit must update inserted indentation independently from Tab Size.");
assert.equal(settingsCompartments.compartments.theme.get(settingsState), testLightTheme,
  "Theme changes must reconfigure the shared editor theme compartment.");
assert.equal(settingsState.doc.toString(), "const value = 1;\n",
  "Changing editor preferences must never rewrite source content.");
assert.equal(
  settingsCompartments.compartments.lineWrapping.get(settingsState),
  EditorView.lineWrapping,
  "Line Wrapping must reconfigure the visual editor extension."
);

const formattedHtml = await formatDocumentText("<main><h1>Hello</h1><p>World</p></main>", "html");
assert.match(formattedHtml, /<main>\n  <h1>Hello<\/h1>\n  <p>World<\/p>\n<\/main>/);
const formattedCss = await formatDocumentText(".card{color:red;background:#fff}", "css");
assert.match(formattedCss, /\.card \{\n  color: red;\n  background: #fff;\n\}/);
const formattedJs = await formatDocumentText("const answer=42;console.log(answer)", "js");
assert.match(formattedJs, /const answer = 42;\nconsole\.log\(answer\);/);
assert.equal(await formatDocumentText("", "html"), "");
await assert.rejects(() => formatDocumentText("const = ;", "js"));
await assert.rejects(() => formatDocumentText("source", "unknown"));

function makeFormattingView(source, cursor) {
  const view = {
    state: EditorState.create({
      doc: source,
      selection: EditorSelection.cursor(cursor === undefined ? 0 : cursor),
      extensions: [history()]
    }),
    dispatch: null
  };
  view.dispatch = function (spec) {
    view.state = view.state.update(spec).state;
  };
  return view;
}
const originalJs = "const answer=42;console.log(answer)";
const inactiveBuffers = {
  html: "<h1>Leave HTML unchanged</h1>",
  css: ".keep{color:red}"
};
const jsView = makeFormattingView(originalJs, originalJs.indexOf("answer") + 2);
assert.equal(await formatDocument(jsView, "js"), true);
assert.match(jsView.state.doc.toString(), /const answer = 42;/);
assert.equal(inactiveBuffers.html, "<h1>Leave HTML unchanged</h1>");
assert.equal(inactiveBuffers.css, ".keep{color:red}");
assert.ok(jsView.state.selection.main.head <= jsView.state.doc.length);
assert.equal(undoDepth(jsView.state), 1, "Format should create one isolated history event.");
assert.equal(undo(jsView), true, "One Undo should reverse the complete formatting operation.");
assert.equal(jsView.state.doc.toString(), originalJs);

const invalidView = makeFormattingView("function {", 0);
await assert.rejects(() => formatDocument(invalidView, "js"));
assert.equal(invalidView.state.doc.toString(), "function {", "A failed format must not alter the source.");
assert.equal(undoDepth(invalidView.state), 0, "A failed format must not create history.");

const unchangedView = makeFormattingView("const value = 1;\n", 0);
assert.equal(await formatDocument(unchangedView, "js"), false);
assert.equal(undoDepth(unchangedView.state), 0);



function makeCompletionContext(source, text, languageSupport, explicit = false) {
  const state = EditorState.create({ doc: text, extensions: [languageSupport] });
  return { state, context: new CompletionContext(state, text.length, explicit) };
}

const htmlCompletion = makeCompletionContext("html", "html5", html());
const htmlResult = htmlSnippetSource(htmlCompletion.context);
assert.ok(htmlResult, "HTML snippets are offered for a matching trigger.");
assert.ok(htmlResult.options.some(option => option.label === "html5"));
assert.ok(htmlSnippets.every(item => item.detail && item.template.includes("${")));
assert.ok(htmlSnippets[0].template.includes("\n"), "The HTML5 snippet must contain real line breaks.");
assert.ok(!htmlSnippets[0].template.includes("\\n"), "The HTML5 snippet must not contain literal escaped newline text.");
assert.ok(htmlCompletion.state.languageDataAt("autocomplete", 2).length > 0);
const htmlIntegrated = EditorState.create({
  doc: "<di",
  extensions: [html(), htmlCompletionExtension]
});
assert.ok(
  htmlIntegrated.languageDataAt("autocomplete", htmlIntegrated.doc.length).includes(htmlSnippetSource),
  "Custom HTML snippets compose with the built-in HTML completion data."
);
const htmlTextIntegrated = EditorState.create({
  doc: "html5",
  extensions: [html(), htmlCompletionExtension]
});
const htmlTextContext = new CompletionContext(htmlTextIntegrated, htmlTextIntegrated.doc.length, true);
const htmlTextResults = htmlTextIntegrated
  .languageDataAt("autocomplete", htmlTextIntegrated.doc.length)
  .map(source => source(htmlTextContext))
  .filter(Boolean);
assert.ok(
  htmlTextResults.some(result => result.options.some(option => option.label === "html5")),
  "The integrated HTML language data must return the html5 snippet in document text."
);
const excludedHtmlContexts = [
  { source: '<div title="html5">', label: "attribute values" },
  { source: "<!-- html5 -->", label: "comments" },
  { source: "<html5", label: "tag names" },
  { source: "<script>html5</script>", label: "JavaScript script bodies" },
  { source: "<style>html5</style>", label: "CSS style bodies" }
];
for (const item of excludedHtmlContexts) {
  const state = EditorState.create({
    doc: item.source,
    extensions: [html(), htmlCompletionExtension]
  });
  const position = item.source.indexOf("html5") + "html5".length;
  const result = htmlSnippetSource(new CompletionContext(state, position, true));
  assert.equal(result, null, "HTML snippets must not appear inside " + item.label + ".");
}

const cssCompletion = makeCompletionContext("css", "flex-center", css());
const cssResult = cssSnippetSource(cssCompletion.context);
assert.ok(cssResult, "CSS snippets are offered for a matching trigger.");
assert.ok(cssResult.options.some(option => option.label === "flex-center"));
assert.ok(cssSnippets.every(item => item.detail && item.template.includes("${")));
const cssIntegrated = EditorState.create({
  doc: ".card { color: red; }",
  extensions: [css(), cssCompletionExtension]
});
assert.ok(
  cssIntegrated.languageDataAt("autocomplete", cssIntegrated.doc.length).includes(cssSnippetSource),
  "Custom CSS snippets compose with the language completion data."
);
const cssTextIntegrated = EditorState.create({
  doc: "flex-center",
  extensions: [css(), cssCompletionExtension]
});
const cssTextContext = new CompletionContext(cssTextIntegrated, cssTextIntegrated.doc.length, true);
const cssTextResults = cssTextIntegrated
  .languageDataAt("autocomplete", cssTextIntegrated.doc.length)
  .map(source => source(cssTextContext))
  .filter(Boolean);
assert.ok(
  cssTextResults.some(result => result.options.some(option => option.label === "flex-center")),
  "The integrated CSS language data must return the flex-center snippet in a declaration context."
);
for (const item of [
  { source: "/* flex-center */", label: "comments" },
  { source: '.card { content: "flex-center"; }', label: "strings" }
]) {
  const state = EditorState.create({ doc: item.source, extensions: [css(), cssCompletionExtension] });
  const position = item.source.indexOf("flex-center") + "flex-center".length;
  const result = cssSnippetSource(new CompletionContext(state, position, true));
  assert.equal(result, null, "CSS snippets must not appear inside " + item.label + ".");
}

const jsSnippetCompletion = makeCompletionContext("js", "event-listener", javascript());
const jsSnippetResult = javascriptCompletionSource(jsSnippetCompletion.context);
assert.ok(jsSnippetResult.options.some(option => option.label === "event-listener"));
assert.ok(javascriptSnippets.every(item => item.detail && item.template.includes("${")));

const browserCompletion = makeCompletionContext("js", "document.que", javascript());
const browserResult = browserApiCompletionSource(browserCompletion.context);
assert.equal(browserResult.from, "document.".length);
assert.ok(browserResult.options.some(option => option.label === "querySelector"));
assert.ok(browserResult.options.every(option => option.detail));
const windowCompletion = makeCompletionContext("js", "window.fe", javascript());
assert.ok(browserApiCompletionSource(windowCompletion.context).options.some(option => option.label === "fetch"));
const consoleCompletion = makeCompletionContext("js", "console.er", javascript());
assert.ok(browserApiCompletionSource(consoleCompletion.context).options.some(option => option.label === "error"));
assert.equal(browserApiCompletionSource(makeCompletionContext("js", "plainWord", javascript()).context), null);
assert.equal(browserApiCompletionSource(makeCompletionContext("js", "other.document.qu", javascript()).context), null);
assert.equal(browserApiCompletionSource(makeCompletionContext("js", "// document.qu", javascript()).context), null);
assert.equal(browserApiCompletionSource(makeCompletionContext("js", '"document.qu"', javascript()).context), null);
assert.ok(browserApi.window.some(option => option.label === "document"));
const jsIntegrated = EditorState.create({
  doc: "document.",
  extensions: [javascript(), javascriptCompletionExtension]
});
assert.ok(
  jsIntegrated.languageDataAt("autocomplete", jsIntegrated.doc.length).includes(javascriptCompletionSource),
  "Custom JavaScript completions compose with built-in JavaScript language data."
);

const snippetView = {
  state: jsSnippetCompletion.state,
  dispatch: null
};
snippetView.dispatch = (transaction) => {
  snippetView.state = transaction.state;
};
const eventSnippet = jsSnippetResult.options.find(option => option.label === "event-listener");
eventSnippet.apply(snippetView, eventSnippet, 0, "event-listener".length);
assert.match(snippetView.state.doc.toString(), /element\.addEventListener\("click"/);
assert.equal(hasNextSnippetField(snippetView.state), true, "Snippet starts at its first tab stop.");
assert.equal(hasPrevSnippetField(snippetView.state), false);
assert.equal(nextSnippetField(snippetView), true, "Tab advances to the next snippet field.");
assert.equal(hasPrevSnippetField(snippetView.state), true);
assert.equal(prevSnippetField(snippetView), true, "Shift-Tab returns to the previous snippet field.");
assert.equal(hasPrevSnippetField(snippetView.state), false);
assert.equal(nextSnippetField(snippetView), true);
assert.equal(nextSnippetField(snippetView), true);
assert.equal(hasNextSnippetField(snippetView.state), false, "The final tab stop exits snippet mode.");

const sandbox = { window: {}, console };
runInNewContext(read("../src/scripts/actions/index.js"), sandbox);
const actions = sandbox.window.AlfaCodeActions;
const uiActionsSource = read("../src/scripts/actions/ui-actions.js");
assert.ok(uiActionsSource.includes("var direction = opts.reverse ? -1 : 1;"), "Keyboard resizing must respect reversed sidebar direction.");
assert.ok(uiActionsSource.includes("cur - step * direction"), "ArrowLeft must use the configured resize direction.");
assert.ok(uiActionsSource.includes("cur + step * direction"), "ArrowRight must use the configured resize direction.");
for (const reverse of [false, true]) {
  const direction = reverse ? -1 : 1;
  assert.equal(100 - 16 * direction, reverse ? 116 : 84);
  assert.equal(100 + 16 * direction, reverse ? 84 : 116);
}

assert.ok(actions, "The central action registry should be created.");
assert.equal(actions.version, 1);
actions.registerGroup("test", {
  sync: context => context.value + 1,
  async: async context => context.value + 2,
  fail: () => { throw new Error("expected failure"); }
});
assert.equal((await actions.run("test", "sync", { value: 41 })).value, 42);
assert.equal((await actions.run("test", "async", { value: 40 })).value, 42);
assert.equal((await actions.run("test", "fail")).error.code, "ACTION_FAILED");
assert.equal((await actions.run("test", "missing")).error.code, "ACTION_NOT_FOUND");
assert.equal((await actions.run("bad:group", "missing")).error.code, "INVALID_ACTION_REFERENCE");
assert.throws(() => actions.registerGroup("test", {}), /already registered/);

const sidebarState = { left: false, right: false };
sandbox.window.AlfaCodeUI = {
  sidebars: {
    left: {
      reveal() { sidebarState.left = true; },
      toggle() { sidebarState.left = !sidebarState.left; },
      close() { sidebarState.left = false; },
      isOpen() { return sidebarState.left; }
    },
    right: {
      reveal() { sidebarState.right = true; },
      toggle() { sidebarState.right = !sidebarState.right; },
      close() { sidebarState.right = false; },
      isOpen() { return sidebarState.right; }
    }
  }
};
let activeTabForClear = null;
const clearConfirmAnswers = [];
sandbox.window.confirm = () => clearConfirmAnswers.shift();
const uiTestDocument = {
  querySelector(selector) {
    return selector === ".tab.active" ? activeTabForClear : null;
  }
};
runInNewContext(read("../src/scripts/actions/ui-actions.js"), {
  window: sandbox.window,
  document: uiTestDocument,
  console
});
assert.equal((await actions.run("ui", "reveal-sidebar", { side: "left" })).ok, true);
assert.equal(sidebarState.left, true);
sidebarState.left = false;
assert.equal((await actions.run("ui", "toggle-sidebar", { side: "left" })).ok, true);
assert.equal(sidebarState.left, true);
assert.equal((await actions.run("ui", "close-sidebar", { side: "left" })).ok, true);
assert.equal(sidebarState.left, false);
sidebarState.left = true;
sidebarState.right = true;
assert.equal((await actions.run("ui", "close-open-sidebars")).value.closed.length, 2);
assert.equal(actions.has("ui", "request-clear"), true);
assert.equal(actions.has("ui", "request-clear-active"), true);
assert.equal(actions.has("ui", "format-document"), true);
let formatInvocations = 0;
sandbox.window.AlfaCodeEditorManager = {
  formatActiveDocument() {
    formatInvocations += 1;
    return Promise.resolve({ formatted: true, language: "html" });
  }
};
const formatActionResult = await actions.run("ui", "format-document");
assert.equal(formatActionResult.ok, true);
assert.equal(formatInvocations, 1, "The toolbar action delegates to the active editor manager.");
delete sandbox.window.AlfaCodeEditorManager;
assert.ok(read("../src/editor/index.html").includes("id=\"editorFormatButton\""), "The toolbar exposes Format Document.");
const formatManagerSource = read("../src/editors/editor-manager.js");
assert.ok(formatManagerSource.includes("codeMirror.formatDocument(editor.view, language)"));
assert.ok(formatManagerSource.includes('editor.ta.value = value;'));
assert.ok(formatManagerSource.includes('editor.ta.dispatchEvent(new Event("input",{bubbles:true}));'));



function makeElement() {
  return {
    value: "",
    listeners: {},
    classList: { add() {}, remove() {} },
    addEventListener(name, handler) { this.listeners[name] = handler; },
    click() { this.clicked = true; }
  };
}

const htmlEditor = makeElement();
const cssEditor = makeElement();
const jsEditor = makeElement();
const frame = { srcdoc: "", contentWindow: {} };
const importFile = makeElement();
const importButton = makeElement();
const htmlTab = makeElement();
const documentHandlers = {};
const toastMessages = [];
const localStore = new Map();
const localStorage = {
  getItem(key) { return localStore.has(key) ? localStore.get(key) : null; },
  setItem(key, value) { localStore.set(key, value); }
};
let timerId = 0;
const timers = new Map();
const fakeWindow = sandbox.window;
fakeWindow.localStorage = localStorage;
fakeWindow.addEventListener = () => {};
fakeWindow.AlfaCodeEditorDOM = {
  frame,
  html: htmlEditor,
  css: cssEditor,
  js: jsEditor,
  showToast(message, isError) { toastMessages.push({ message, isError: !!isError }); }
};

const fakeDocument = {
  getElementById(id) {
    if (id === "previewFrame") return frame;
    if (id === "importFile") return importFile;
    if (id === "importBtn") return importButton;
    if (id === "tab-html") return htmlTab;
    return null;
  },
  querySelector(selector) {
    if (selector === "#panel-html textarea") return htmlEditor;
    if (selector === "#panel-css textarea") return cssEditor;
    if (selector === "#panel-js textarea") return jsEditor;
    return null;
  },
  querySelectorAll() { return []; },
  addEventListener(name, handler) { documentHandlers[name] = handler; }
};

class FakeDOMParser {
  parseFromString(input) {
    const head = { firstChild: null, innerHTML: "", appendChild() {}, insertBefore() {} };
    const body = { innerHTML: "", appendChild() {} };
    const documentElement = { outerHTML: input };
    return {
      childNodes: [documentElement],
      documentElement,
      head,
      body,
      querySelector() { return null; },
      querySelectorAll() { return []; },
      createElement() { return { textContent: "", setAttribute() {} }; },
      createTreeWalker() { return { nextNode() { return null; } }; }
    };
  }
}

class FakeXMLSerializer {
  serializeToString(node) { return String(node || ""); }
}

class FakeFileReader {
  readAsText(file) {
    this.result = file.text || "";
    if (this.onload) this.onload();
  }
}

const actionSandbox = {
  window: fakeWindow,
  document: fakeDocument,
  localStorage,
  DOMParser: FakeDOMParser,
  XMLSerializer: FakeXMLSerializer,
  FileReader: FakeFileReader,
  console,
  setTimeout(callback, delay) {
    const id = ++timerId;
    timers.set(id, { callback, delay });
    return id;
  },
  clearTimeout(id) { timers.delete(id); }
};

runInNewContext(read("../src/scripts/actions/editor-actions.js"), actionSandbox);
assert.equal(actions.has("editor", "buffer-changed"), true);
assert.equal(actions.has("editor", "paste-html-document"), true);
assert.equal(actions.has("editor", "import-html-document"), true);
assert.equal(actions.has("editor", "clear"), true);

htmlEditor.value = "clear html";
cssEditor.value = "keep css";
jsEditor.value = "keep js";
const clearActiveResult = await actions.run("editor", "clear", {
  scope: "active",
  tab: "html"
});
assert.equal(clearActiveResult.ok, true);
assert.equal(htmlEditor.value, "");
assert.equal(cssEditor.value, "keep css");
assert.equal(jsEditor.value, "keep js");

const clearAllResult = await actions.run("editor", "clear", { scope: "all" });
assert.equal(clearAllResult.ok, true);
assert.equal(htmlEditor.value, "");
assert.equal(cssEditor.value, "");
assert.equal(jsEditor.value, "");

assert.ok(frame.srcdoc.includes("<!DOCTYPE html>"));

const bufferResult = await actions.run("editor", "buffer-changed", { target: htmlEditor });
assert.equal(bufferResult.ok, true);
assert.equal(bufferResult.value.scheduled, true);

htmlEditor.value = "before-after";
htmlEditor.selectionStart = 6;
htmlEditor.selectionEnd = 6;
let pastePrevented = false;
const pastedDocument = "<!doctype html><html><body>pasted</body></html>";
const pasteResult = await htmlEditor.listeners.paste({
  clipboardData: { getData: () => pastedDocument },
  preventDefault() { pastePrevented = true; }
});
assert.equal(pastePrevented, true);
assert.equal(pasteResult.ok, true);
assert.equal(htmlEditor.value, "before" + pastedDocument + "-after");

activeTabForClear = { dataset: { tab: "css" } };
htmlEditor.value = "preserve html";
cssEditor.value = "clear css";
jsEditor.value = "preserve js";
clearConfirmAnswers.push(true);
const confirmedActiveClear = await actions.run("ui", "request-clear");
assert.equal(confirmedActiveClear.ok, true);
assert.equal(confirmedActiveClear.value.scope, "active");
assert.equal(htmlEditor.value, "preserve html");
assert.equal(cssEditor.value, "");
assert.equal(jsEditor.value, "preserve js");

cssEditor.value = "clear after confirmation";
clearConfirmAnswers.push(false);
const cancelledActiveClear = await actions.run("ui", "request-clear-active");
assert.equal(cancelledActiveClear.ok, true);
assert.equal(cancelledActiveClear.value.cancelled, true);
assert.equal(cssEditor.value, "clear after confirmation");

clearConfirmAnswers.push(true);
const toolbarActiveClear = await actions.run("ui", "request-clear-active");
assert.equal(toolbarActiveClear.ok, true);
assert.equal(toolbarActiveClear.value.scope, "active");
assert.equal(htmlEditor.value, "preserve html");
assert.equal(cssEditor.value, "");
assert.equal(jsEditor.value, "preserve js");

htmlEditor.value = "clear all html";
cssEditor.value = "clear all css";
jsEditor.value = "clear all js";
clearConfirmAnswers.push(false, true);
const confirmedAllClear = await actions.run("ui", "request-clear");
assert.equal(confirmedAllClear.ok, true);
assert.equal(confirmedAllClear.value.scope, "all");
assert.equal(htmlEditor.value, "");
assert.equal(cssEditor.value, "");
assert.equal(jsEditor.value, "");

let importSyncCalls = 0;
fakeWindow.AlfaCodeEditorManager = {
  syncFromBuffers() { importSyncCalls += 1; }
};
const importedDocument = "<!doctype html><html><body>imported</body></html>";
const editorImportResult = await actions.run("editor", "import-html-document", {
  text: importedDocument,
  fileName: "direct.html"
});
assert.equal(editorImportResult.ok, true);
assert.equal(htmlEditor.value, importedDocument);
assert.equal(importSyncCalls, 1, "HTML document import must sync all CodeMirror buffers.");
assert.equal(htmlTab.clicked, true);

runInNewContext(read("../src/scripts/actions/file-actions.js"), actionSandbox);
assert.equal(actions.has("file", "import-html"), true);
const selectedFile = {
  name: "selected.html",
  type: "text/html",
  size: 40,
  text: "<!doctype html><html><body>from file</body></html>"
};
const inputTarget = { files: [selectedFile], value: "selected.html" };
const inputResult = await importFile.listeners.change({ target: inputTarget });
assert.equal(inputTarget.value, "");
assert.equal(inputResult.ok, true);
assert.equal(htmlEditor.value, selectedFile.text);
assert.equal(importSyncCalls, 2, "File-picker import must sync all CodeMirror buffers.");

let dropPrevented = false;
const droppedFile = {
  name: "dropped.html",
  type: "text/html",
  size: 35,
  text: "<!doctype html><html><body>dropped</body></html>"
};
const dropResult = await documentHandlers.drop({
  dataTransfer: { files: [droppedFile] },
  preventDefault() { dropPrevented = true; }
});
assert.equal(dropPrevented, true);
assert.equal(dropResult.ok, true);
assert.equal(htmlEditor.value, droppedFile.text);

assert.ok(timers.size > 0, "Editor updates should schedule preview and persistence work.");

const managerSource = read("../src/editors/editor-manager.js");
assert.ok(!managerSource.includes('localStorage.getItem("alfa-code:editor-mode")'));
assert.ok(!managerSource.includes("editorEngineSwitch"));
assert.ok(managerSource.includes('getMode:function() { return "codemirror"; }'));
assert.ok(!read("../src/header/index.html").includes("editorEngineSwitch"));
assert.ok(!read("../scripts/build.mjs").includes("src/editors/simple/index.js"));
const managerElements = {
  editorUndoButton: { disabled: true, addEventListener() {} },
  editorRedoButton: { disabled: true, addEventListener() {} },
  editorSearchButton: { addEventListener(type, handler) { this.clickHandler = handler; } }
};
const managerCreated = [];
let managerSearchView = null;
let managerSearchOpen = false;
let managerSearchCloseCalls = 0;
const resetManagerDocument = {
  readyState:"complete",
  getElementById(id) { return managerElements[id] || null; },
  querySelector() { return { dataset: { tab: "html" } }; },
  createElement() { return {className:"",hidden:false,requestMeasure(){}}; },
  addEventListener() {},
  dispatchEvent() {}
};
for (const key of ["html","css","js"]) {
  const textarea = {value:key+" source",hidden:false,addEventListener(){},dispatchEvent(){}};
  managerElements["panel-"+key] = {
    querySelector() { return textarea; },
    appendChild(host) { managerCreated.push({key,host,textarea}); }
  };
}
const managerWindow = {
  AlfaCodeCodeMirror: {
    isolateHistory: { of(value) { return { isolateHistory: value }; } },
    undoDepth(state) { return state.doc.toString().includes("updated") ? 1 : 0; },
    redoDepth() { return 0; },
    openSearchPanel(view) { managerSearchView = view; managerSearchOpen = true; return true; },
    closeSearchPanel(view) { managerSearchCloseCalls += 1; managerSearchOpen = false; return true; },
    searchPanelOpen() { return managerSearchOpen; },
    create(host,language,value) {
      const item = managerCreated.find(entry => entry.host === host);
      item.language = language;
      let documentValue = value;
      const view = {
        state: { doc: { toString: () => documentValue, get length() { return documentValue.length; } } },
        dispatch(transaction) {
          item.lastTransaction = transaction;
          if (transaction.changes) documentValue = transaction.changes.insert;
        },
        requestMeasure() {}
      };
      item.view = view;
      return view;
    }
  }
};
runInNewContext(managerSource,{window:managerWindow,document:resetManagerDocument,Event:class{},CustomEvent:class{},console});
assert.equal(managerWindow.AlfaCodeEditorManager.getMode(),"codemirror");
assert.equal(managerCreated.length,3);
assert.deepEqual(managerCreated.map(item=>item.language).sort(),["css","html","js"]);
assert.ok(managerCreated.every(item=>item.textarea.hidden === true));
assert.ok(managerCreated.every(item=>item.host.hidden === false));
assert.equal(managerWindow.AlfaCodeEditorManager.setMode("simple"),false);
assert.equal(managerWindow.AlfaCodeEditorManager.toggleSearchPanel(), true, "Search must open the native CodeMirror panel.");
assert.equal(managerSearchView, managerCreated[0].view, "Search must target the currently active editor.");
assert.equal(managerSearchOpen, true);
assert.equal(managerWindow.AlfaCodeEditorManager.toggleSearchPanel(), true, "Clicking Search again must close the panel.");
assert.equal(managerSearchOpen, false);
assert.equal(managerSearchCloseCalls, 1);
assert.ok(read("../src/editor/index.html").includes('id="editorSearchButton"'), "The Search button must be in the editor toolbar.");
assert.ok(read("../src/scripts/actions/ui-actions.js").includes('getElementById("editorSearchButton")'), "The existing Search button must call the editor manager.");
assert.ok(read("../src/scripts/actions/ui-actions.js").includes("toggleSearchPanel()"), "The Search toolbar button must toggle the panel open and closed.");
assert.ok(read("../src/editors/codemirror/index.js").includes("closeSearchPanel") && read("../src/editors/codemirror/index.js").includes("searchPanelOpen"), "CodeMirror native panel close and visibility APIs must be exposed.");

// Programmatic buffer replacements (Import, Clear, Reset and split Paste) must
// become one isolated history event per changed document and refresh toolbar state.
for (const item of managerCreated) item.textarea.value = item.key + " updated";
managerWindow.AlfaCodeEditorManager.syncFromBuffers();
assert.ok(managerCreated.every(item => item.lastTransaction), "Every changed editor buffer must sync to CodeMirror.");
assert.ok(managerCreated.every(item => item.lastTransaction.annotations.isolateHistory === "full"), "Programmatic sync must close the previous history group.");
assert.equal(managerElements.editorUndoButton.disabled, false, "Undo must become available after a buffer sync.");
assert.equal(managerElements.editorRedoButton.disabled, true, "Redo must remain disabled when no redo event exists.");
assert.ok(managerCreated.every(item => item.view.state.doc.toString() === item.textarea.value), "Textarea and CodeMirror documents must match after sync.");


const projectHeader = read("../src/header/index.html");
const projectUi = read("../src/scripts/actions/ui-actions.js");
const projectActions = read("../src/scripts/actions/project-actions.js");
const fileActions = read("../src/scripts/actions/file-actions.js");
const projectBuild = read("../scripts/build.mjs");
const buildScriptSource = projectBuild;
assert.ok(buildScriptSource.includes('import { buildSync } from "esbuild";'),
  "The build script must invoke esbuild through its cross-platform JavaScript API.");
assert.ok(buildScriptSource.includes("buildSync({"),
  "The CodeMirror bundle must be generated through esbuild.buildSync.");
assert.ok(!buildScriptSource.includes("node_modules/esbuild/bin/esbuild"),
  "The native esbuild executable must never be passed to Node as a JavaScript file.");
assert.ok(!buildScriptSource.includes("execFileSync(process.execPath"),
  "The build script must not launch the native esbuild binary through Node.");
assert.ok(!projectHeader.includes('id="projectMenuButton"'), "The Project dropdown button must be removed from the header.");
assert.ok(!projectHeader.includes('id="projectMenu"'), "The Project dropdown must be removed from the header.");
assert.ok(!projectHeader.includes('id="projectDownloadButton"') && !projectHeader.includes('id="projectImportButton"') && !projectHeader.includes('id="projectResetButton"'), "Project actions must no longer live in the header.");
assert.ok(projectHeader.includes('id="importFile"'));
assert.ok(projectHeader.includes('id="importFile"'));
assert.ok(!projectHeader.includes('data-component-companion="header"'));
assert.ok(projectBuild.includes('"comp":null'), "Header import input is embedded in the header component; no companion is required.");
assert.ok(!projectHeader.includes('id="toolsButton"'));
assert.ok(!projectBuild.includes('src/tools/index.html'));
assert.ok(!projectBuild.includes('id="toolsView"'));
assert.ok(!projectUi.includes("projectMenuButton") && !projectUi.includes("setProjectMenuOpen"), "Project dropdown handling must be removed.");
assert.ok(!projectUi.includes("show-tools"));
assert.ok(projectActions.includes('registerGroup("project"'));
assert.ok(projectActions.includes('download: download'));
assert.ok(projectActions.includes('reset: reset'));
assert.ok(fileActions.includes('getElementById("projectImportButton")'));
assert.ok(projectBuild.includes('"src/scripts/actions/project-actions.js"'));
assert.ok(!projectUi.includes('toolsDownloadButton'));
assert.ok(!projectUi.includes('toolsResetButton'));
const settingsMarkup = read("../src/settings/index.html");
assert.ok(settingsMarkup.includes('id="settingsBackToEditorButton" data-back-to-editor'));
assert.ok(settingsMarkup.includes('class="settings-menu"'));
assert.ok(settingsMarkup.includes('data-settings-target="general"'));
assert.ok(settingsMarkup.includes('class="settings-content"'));
assert.ok(projectUi.includes('runUIAction("show-editor")'));


const editorMarkup = read("../src/editor/index.html");
const headerMarkup = read("../src/header/index.html");
assert.ok(editorMarkup.indexOf('class="editor-toolbar"') < editorMarkup.indexOf('class="tabs"'), "The history toolbar must appear above the code tabs.");
assert.ok(editorMarkup.includes('class="editor-toolbar-inner"'), "Toolbar controls must use a horizontally scrollable inner track.");
assert.ok(editorMarkup.includes('editor-toolbar-group--start') && editorMarkup.includes('id="editorUndoButton"'), "Undo must be placed in the left toolbar group.");
assert.ok(editorMarkup.includes('editor-toolbar-group--center') && editorMarkup.includes('id="editorClearButton"'), "Additional editor actions must be centered.");
assert.ok(editorMarkup.includes('editor-toolbar-group--end') && editorMarkup.includes('id="editorRedoButton"'), "Redo must be placed in the right toolbar group.");
assert.ok(editorMarkup.includes('overflow-x: auto') && editorMarkup.includes('scrollbar-width: thin'), "The editor toolbar must support horizontal scrolling.");
assert.ok(editorMarkup.includes('id="editorUndoButton"') && editorMarkup.includes('aria-label="Undo"'));
assert.ok(editorMarkup.includes('id="editorRedoButton"') && editorMarkup.includes('aria-label="Redo"'));
assert.ok(editorMarkup.includes('id="editorClearButton"') && editorMarkup.includes('aria-label="Clear active tab"'));
assert.ok(editorMarkup.includes('id="projectDownloadButton"') && editorMarkup.includes('href="#i-download"'));
assert.ok(editorMarkup.includes('id="projectImportButton"') && editorMarkup.includes('href="#i-upload"'));
assert.ok(editorMarkup.includes('id="projectResetButton"') && editorMarkup.includes('href="#i-refresh-cw"'));
assert.ok(editorMarkup.includes('href="#i-trash-2"'));
assert.ok(projectUi.includes('"request-clear-active": requestClearActive'));
assert.ok(projectUi.includes("Clear all content in the active "));
assert.ok(projectUi.includes("Use Undo to restore the previous content."));
assert.ok(editorMarkup.includes('href="#i-undo-2"') && editorMarkup.includes('href="#i-redo-2"'));
assert.ok(!headerMarkup.includes('aria-label="Undo"') && !headerMarkup.includes('aria-label="Redo"'), "Undo and Redo controls belong only in the editor toolbar.");
assert.ok(!headerMarkup.includes('id="searchBtn"'), "Search must no longer be in the header.");
assert.ok(editorMarkup.includes('id="editorSearchButton"') && editorMarkup.includes('aria-label="Search"') && !editorMarkup.includes(">Search<"), "The editor toolbar Search control must be icon-only.");
const codeMirrorSource = read("../src/editors/codemirror/index.js");
assert.ok(codeMirrorSource.includes("./completions/html.mjs"));
assert.ok(codeMirrorSource.includes("./completions/css.mjs"));
assert.ok(codeMirrorSource.includes("./completions/javascript.mjs"));
assert.ok(codeMirrorSource.includes("languages[language]"));
assert.ok(codeMirrorSource.includes('from "@codemirror/commands"'));
assert.ok(codeMirrorSource.includes('from "@codemirror/search"'));
assert.ok(codeMirrorSource.includes("openSearchPanel"));
assert.ok(codeMirrorSource.includes("search({ top: true })"), "CodeMirror Search must render in the top panel.");
const searchPanelStyles = read("../src/editor/index.html");
assert.ok(searchPanelStyles.includes("min-width: 320px;"), "The Search panel must never shrink below its fixed width.");
assert.ok(searchPanelStyles.includes("max-width: none;"), "The Search panel must not be capped by the editor width.");
assert.ok(searchPanelStyles.includes("flex: 0 0 auto;") && searchPanelStyles.includes("height: auto;"), "The Search panel height must follow its content instead of using the fixed width as its height.");
const searchPackageSource = read("../node_modules/@codemirror/search/dist/index.js");
assert.ok(searchPackageSource.includes('name: "close"'), "The installed CodeMirror Search package must expose its native close button by the documented name attribute.");
assert.ok(searchPackageSource.includes('onclick: () => closeSearchPanel(view)'), "The native close button must call CodeMirror's closeSearchPanel command.");
assert.ok(searchPackageSource.includes('"aria-label": phrase(view, "close")'), "The native close button must expose an accessible close label.");
assert.ok(searchPanelStyles.includes('.cm-panels.cm-panels-top .cm-search') && searchPanelStyles.includes("position: relative;") && searchPanelStyles.includes("width: 320px;"), "The fixed-width Search panel must establish its own positioning context so the close button stays inside it, away from the editor/preview divider.");
assert.ok(searchPanelStyles.includes('.cm-search button[name="close"]{') && searchPanelStyles.includes("position: absolute;") && searchPanelStyles.includes("z-index: 2;"), "The exact native Search close button must be visibly positioned above the panel.");
assert.ok(searchPanelStyles.includes('.cm-search button[name="close"]:focus-visible{') && searchPanelStyles.includes("outline: 2px solid var(--c-turquoise);"), "The Search close button must have a visible keyboard focus state.");
assert.ok(searchPanelStyles.includes("width: 26px;") && searchPanelStyles.includes("height: 26px;") && searchPanelStyles.includes("background: var(--c-tint-09);"), "The Search close button must have a distinct, consistently sized visual surface.");
assert.ok(searchPanelStyles.includes(".cm-editor{") && searchPanelStyles.includes("min-width: 320px;"), "The editor must not shrink below the Search panel width.");
assert.ok(searchPanelStyles.includes(".tab-panel{") && searchPanelStyles.includes("position: absolute;") && searchPanelStyles.includes("padding: 14px;"), "The editor tab panel must retain its 14px horizontal inset, which contributes to the required outer pane width.");
assert.ok(searchPanelStyles.includes(".pane.left:has(.cm-search){") && searchPanelStyles.includes("min-width: 348px;"), "The editor pane must account for both 14px tab-panel insets plus the full 320px Search panel, preventing its close button from being clipped at the divider.");
assert.ok(searchPanelStyles.includes(".cm-editor-host{") && searchPanelStyles.includes("width: 100%;") && searchPanelStyles.includes("overflow-x: auto;"), "Narrow editor hosts must scroll instead of allowing Search and editor content to overlap.");
assert.ok(codeMirrorSource.includes("export { undo, redo, undoDepth, redoDepth, isolateHistory, openSearchPanel, closeSearchPanel, searchPanelOpen };"), "CodeMirror must expose the native Search panel open, close, and visibility APIs.");
const editorManagerSource = read("../src/editors/editor-manager.js");
assert.ok(editorManagerSource.includes('getElementById("editorUndoButton")'));
assert.ok(editorManagerSource.includes('getElementById("editorRedoButton")'));
assert.ok(editorManagerSource.includes('runHistoryCommand("undo")'));
assert.ok(editorManagerSource.includes('runHistoryCommand("redo")'));


const emailWorkflow = read("../.github/workflows/email-standalone.yml");
const emailPartsScript = read("./prepare-email-parts.mjs");
assert.ok(emailWorkflow.includes("workflow_dispatch:"), "Email delivery must be manually triggered.");
assert.ok(emailWorkflow.includes("confirm_send:") && emailWorkflow.includes("if: inputs.confirm_send == true"), "Email delivery must require explicit confirmation.");
assert.ok(emailWorkflow.includes('to: "a.mamghanian@isaco.ir"'), "The delivery recipient must be fixed to the requested address.");
assert.ok(emailWorkflow.includes('from: "AlfaCode <alfamaniya93@gmail.com>"'), "The delivery sender must be the requested Gmail account.");
assert.ok(emailWorkflow.includes("\${{ secrets.SMTP_PASSWORD }}") && emailWorkflow.includes("\${{ secrets.SMTP_USERNAME }}"), "SMTP credentials must be provided only through GitHub secrets.");
assert.ok(emailWorkflow.includes("dist/Alfa-Code-standalone.html"), "The workflow must send the generated standalone output.");
assert.ok(emailWorkflow.includes("attachments: \${{ steps.parts.outputs.attachments }}"), "All generated BIN parts must be attached to the email.");
assert.ok(!/continue-on-error:\s*true/.test(emailWorkflow), "SMTP send failures must fail the workflow instead of being silently ignored.");
assert.ok(emailPartsScript.includes("1024 * 1024"), "The splitter must enforce a one-MiB attachment ceiling.");
assert.ok(emailPartsScript.includes(".bin"), "Generated attachment files must use the BIN extension.");
assert.ok(emailPartsScript.includes("Buffer.concat") && emailPartsScript.includes("reconstructed.equals(source)"), "The splitter must verify byte-for-byte reconstruction.");
assert.ok(!emailPartsScript.includes("OFFLINE-EMAIL-TRANSFER"), "No transfer markers may be inserted into attachment contents.");

const emailTemp = mkdtempSync(join(tmpdir(), "alfacode-email-parts-"));
try {
  const sourcePath = join(emailTemp, "standalone.html");
  const outputPath = join(emailTemp, "parts");
  const sourceBytes = Buffer.from("<!doctype html>\n<div>سلام AlfaCode ✓</div>\n" + "x".repeat(40), "utf8");
  writeFileSync(sourcePath, sourceBytes);
  execFileSync(process.execPath, [fileURLToPath(new URL("./prepare-email-parts.mjs", import.meta.url)), sourcePath, outputPath, "32"]);
  const partNames = readdirSync(outputPath).sort();
  assert.ok(partNames.length > 1, "The test source must be split into multiple parts.");
  assert.ok(partNames.every(name => /^alfacode-part-\d{3}-of-\d{3}\.bin$/.test(name)), "Attachment filenames must carry ordering metadata while retaining the BIN extension.");
  const partBuffers = partNames.map(name => {
    const partPath = join(outputPath, name);
    assert.ok(statSync(partPath).size <= 32, "Every part must remain within the configured byte ceiling.");
    return readFileSync(partPath);
  });
  assert.deepEqual(Buffer.concat(partBuffers), sourceBytes, "Concatenating attachments in filename order must reproduce the exact original code bytes.");
  assert.ok(partBuffers.every(part => part.toString("utf8").length > 0), "Each attachment must contain a non-empty raw code segment.");
} finally {
  rmSync(emailTemp, { recursive: true, force: true });
}


const multiTabScenarioTextareas = {
  html: makeElement(),
  css: makeElement(),
  js: makeElement()
};
multiTabScenarioTextareas.html.value = "<h1>Before reset</h1>";
multiTabScenarioTextareas.css.value = "body { color: red; }";
multiTabScenarioTextareas.js.value = "console.log('before');";
const multiTabScenarioButtons = { editorUndoButton: makeElement(), editorRedoButton: makeElement() };
const multiTabScenarioPanels = {
  "panel-html": { appendChild() {} , querySelector() { return multiTabScenarioTextareas.html; } },
  "panel-css": { appendChild() {} , querySelector() { return multiTabScenarioTextareas.css; } },
  "panel-js": { appendChild() {} , querySelector() { return multiTabScenarioTextareas.js; } }
};
let multiTabScenarioActiveTab = { dataset: { tab: "html" } };
const multiTabScenarioDocument = {
  readyState: "complete",
  getElementById(id) { return multiTabScenarioButtons[id] || multiTabScenarioPanels[id] || null; },
  querySelector(selector) { return selector === ".tab.active" ? multiTabScenarioActiveTab : null; },
  createElement() { return { className: "", appendChild() {} }; },
  addEventListener() {},
  dispatchEvent() {}
};
const multiTabScenarioViews = {};
const multiTabScenarioAppliedSettings = [];
let multiTabScenarioUndoCalls = 0;
let multiTabScenarioRedoCalls = 0;
fakeWindow.AlfaCodeCodeMirror = {
  create(host, key, value, onChange, settings) {
    const view = {
      state: { doc: { toString: () => value, get length() { return view.state.doc.toString().length; } } },
      requestMeasure() {},
      dispatch(transaction) {
        const next = transaction.changes.insert;
        view.state.doc = { toString: () => next, get length() { return next.length; } };
      }
    };
    multiTabScenarioViews[key] = view;
    return view;
  },
  applySettings(view, settings) { multiTabScenarioAppliedSettings.push({ view, settings }); return true; },
  undo() { multiTabScenarioUndoCalls++; return false; },
  redo() { multiTabScenarioRedoCalls++; return false; },
  undoDepth() { return 0; },
  redoDepth() { return 0; }
};
runInNewContext(read("../src/editors/editor-manager.js"), {
  window: fakeWindow,
  document: multiTabScenarioDocument,
  Event,
  CustomEvent: class CustomEvent { constructor(type, init) { this.type = type; this.detail = init && init.detail; } },
  console
});
const manager = fakeWindow.AlfaCodeEditorManager;
assert.ok(manager, "The editor manager should initialize.");
assert.equal(typeof manager.applySettings, "function", "The editor manager must expose global settings propagation.");
const globalEditorSettings = { lineWrapping: true, tabSize: 2, indentUnit: "\t", theme: "light" };
assert.equal(manager.applySettings(globalEditorSettings), true);
assert.equal(multiTabScenarioAppliedSettings.length, 3, "Global settings must be applied to all three editor views, not only the active tab.");
assert.ok(multiTabScenarioAppliedSettings.every(item => item.settings === globalEditorSettings));
assert.equal(manager.resetAll(), true, "Project reset should be registered as a coordinated operation.");
assert.deepEqual(
  [multiTabScenarioTextareas.html.value, multiTabScenarioTextareas.css.value, multiTabScenarioTextareas.js.value],
  ["", "", ""],
  "Reset should clear all three tab buffers."
);
assert.equal(manager.undo(), true, "One Undo should restore the coordinated reset.");
assert.deepEqual(
  [multiTabScenarioTextareas.html.value, multiTabScenarioTextareas.css.value, multiTabScenarioTextareas.js.value],
  ["<h1>Before reset</h1>", "body { color: red; }", "console.log('before');"],
  "One Undo must restore inactive and active tabs together."
);
assert.equal(manager.redo(), true, "One Redo should reapply the coordinated reset.");
assert.deepEqual(
  [multiTabScenarioTextareas.html.value, multiTabScenarioTextareas.css.value, multiTabScenarioTextareas.js.value],
  ["", "", ""],
  "One Redo must clear all three tabs together."
);
multiTabScenarioTextareas.html.value = "new edit after reset";
manager.syncFromBuffers();
assert.equal(manager.undo(), false, "A later edit must prevent the older coordinated reset from skipping ahead of normal editor history.");
assert.equal(multiTabScenarioUndoCalls, 1, "Normal CodeMirror Undo should remain available after a subsequent edit.");


const diagnosticsSource = read("../src/editors/codemirror/diagnostics.mjs");
const codeMirrorEditorSource = read("../src/editors/codemirror/index.js");
assert.ok(diagnosticsSource.includes("linter(") && diagnosticsSource.includes("node.type.isError"), "Diagnostics must convert actual parser Error Nodes through CodeMirror's lint extension.");
assert.ok(!diagnosticsSource.includes("lintGutter"), "Diagnostics must not add a new gutter lane or alter editor layout.");
assert.ok(codeMirrorEditorSource.includes("createSyntaxDiagnostics(language)"), "Syntax diagnostics must be installed in every language editor.");

const parserDiagnosticCases = [
  {
    name: "html",
    parser: htmlLanguage.parser,
    valid: "<main><p>valid</p></main>",
    invalid: "<div><span></div>"
  },
  {
    name: "css",
    parser: cssLanguage.parser,
    valid: "a { color: red; }",
    invalid: "a { color red; }"
  },
  {
    name: "js",
    parser: javascriptLanguage.parser,
    valid: "const value = 1;",
    invalid: "const value = ;"
  }
];

for (const testCase of parserDiagnosticCases) {
  const validDiagnostics = collectParserDiagnostics(
    testCase.parser.parse(testCase.valid),
    testCase.valid.length,
    testCase.name
  );
  assert.deepEqual(validDiagnostics, [], testCase.name + " valid syntax must not produce parser diagnostics.");

  const invalidDiagnostics = collectParserDiagnostics(
    testCase.parser.parse(testCase.invalid),
    testCase.invalid.length,
    testCase.name
  );
  assert.ok(invalidDiagnostics.length > 0, testCase.name + " invalid syntax sample must produce at least one parser diagnostic.");
  for (const diagnostic of invalidDiagnostics) {
    assert.equal(diagnostic.severity, "error");
    assert.ok(diagnostic.from >= 0 && diagnostic.to <= testCase.invalid.length && diagnostic.from < diagnostic.to,
      testCase.name + " diagnostic ranges must be non-empty and within the document.");
    assert.ok(diagnostic.message.includes("syntax error"));
    assert.equal(diagnostic.source, "AlfaCode syntax parser");
  }

  const correctedDiagnostics = collectParserDiagnostics(
    testCase.parser.parse(testCase.valid),
    testCase.valid.length,
    testCase.name
  );
  assert.deepEqual(correctedDiagnostics, [], testCase.name + " diagnostics must clear when corrected syntax is parsed.");
  assert.deepEqual(collectParserDiagnostics(testCase.parser.parse(""), 0, testCase.name), [],
    testCase.name + " empty documents must not produce diagnostics.");
}


const styleDiagnosticSource = read("../src/editors/codemirror/style-diagnostics.mjs");
assert.ok(styleDiagnosticSource.includes("createStyleDiagnostics") && styleDiagnosticSource.includes("delay: 750"),
  "Style lint must use the existing local CodeMirror lint infrastructure with a debounce.");
assert.ok(codeMirrorEditorSource.includes("createStyleDiagnostics(language)"),
  "Style lint must be installed in all three language editors.");

const styleCases = [
  {
    name: "js",
    parser: javascriptLanguage.parser,
    valid: 'const used = "world"; console.log(used);',
    styled: "const unused = 'hello'\nconst used = \"world\";\nconsole.log(used)",
    rules: ["Unused variable", "single quotes", "Missing semicolon"]
  },
  {
    name: "css",
    parser: cssLanguage.parser,
    valid: ".box { color: red; background: blue; }",
    styled: ".box { color: 'red'; color: blue }",
    rules: ["single quotes", "Duplicate CSS property", "trailing semicolon"]
  },
  {
    name: "html",
    parser: htmlLanguage.parser,
    valid: '<div id="box" class="card"></div>',
    styled: "<div id=box class='card' class=\"wide\"></div>",
    rules: ["Quote this HTML attribute", "single quotes", "Duplicate HTML attribute"]
  }
];

for (const testCase of styleCases) {
  const validWarnings = collectStyleDiagnostics(
    testCase.parser.parse(testCase.valid),
    testCase.valid,
    testCase.name
  );
  assert.deepEqual(validWarnings, [], testCase.name + " consistent style must not produce warnings.");

  const styleTree = testCase.parser.parse(testCase.styled);
  const warnings = collectStyleDiagnostics(styleTree, testCase.styled, testCase.name);
  for (const expectedRule of testCase.rules) {
    assert.ok(warnings.some(item => item.message.includes(expectedRule)),
      testCase.name + " must report the " + expectedRule + " rule.");
  }
  for (const warning of warnings) {
    assert.equal(warning.severity, "warning");
    assert.ok(warning.from >= 0 && warning.to <= testCase.styled.length && warning.from < warning.to,
      testCase.name + " warning ranges must be non-empty and within the document.");
    assert.ok(warning.source.startsWith("AlfaCode "));
  }
  assert.deepEqual(
    collectStyleDiagnostics(testCase.parser.parse(testCase.valid), testCase.valid, testCase.name),
    [],
    testCase.name + " warnings must clear after correcting the style."
  );
}

const jsFalsePositiveSample = [
  "// const ignored = 'comment';",
  "const text = `a 'single' and \"double\" quote`;",
  'const quoted = \'say "hello"\';',
  "console.log(text, quoted);"
].join("\n");
const jsFalsePositiveWarnings = collectStyleDiagnostics(
  javascriptLanguage.parser.parse(jsFalsePositiveSample),
  jsFalsePositiveSample,
  "js"
);
assert.deepEqual(jsFalsePositiveWarnings, [],
  "Comments, template literals, and single-quoted strings containing a double quote must not trigger quote/unused warnings.");

const jsMixed = "const unused = 'text'; const broken = ;";
const mixedSyntax = collectParserDiagnostics(
  javascriptLanguage.parser.parse(jsMixed),
  jsMixed.length,
  "js"
);
const mixedStyle = collectStyleDiagnostics(
  javascriptLanguage.parser.parse(jsMixed),
  jsMixed,
  "js"
);
assert.ok(mixedSyntax.length > 0, "Syntax errors must remain available when style warnings are present.");
assert.ok(mixedStyle.some(item => item.message.includes("Unused variable")),
  "Style warnings must coexist with parser syntax diagnostics.");

const lightSyntaxThemeSource = read("../src/editors/codemirror/light-syntax-theme.mjs");
const lightCodeMirrorSource = read("../src/editors/codemirror/index.js");
assert.equal(LIGHT_SYNTAX_COLORS.tag, "var(--c-editor-light-syntax-tag)", "HTML tag names must use the dedicated dark-green token.");
assert.equal(LIGHT_SYNTAX_COLORS.delimiter, "var(--c-editor-light-syntax-delimiter)", "Tag delimiters and operators must use the dedicated dark-gray token.");
assert.equal(LIGHT_SYNTAX_COLORS.attribute, "var(--c-editor-light-syntax-attribute)", "HTML attributes must use the dedicated dark-purple token.");
assert.equal(LIGHT_SYNTAX_COLORS.string, "var(--c-editor-light-syntax-string)", "Quoted values and strings must use the dedicated dark-red token.");
assert.equal(LIGHT_SYNTAX_COLORS.comment, "var(--c-editor-light-syntax-comment)", "Comments must use a distinct readable token.");
assert.equal(LIGHT_SYNTAX_COLORS.text, "var(--c-editor-light-syntax-text)", "Default code text must use the very-dark token.");
assert.ok(lightSyntaxThemeSource.includes("tags.tagName"));
assert.ok(lightSyntaxThemeSource.includes("tags.angleBracket"));
assert.ok(lightSyntaxThemeSource.includes("tags.attributeName"));
assert.ok(lightSyntaxThemeSource.includes("tags.attributeValue"));
assert.ok(lightSyntaxThemeSource.includes("tags.propertyName"));
assert.ok(lightSyntaxThemeSource.includes("tags.keyword"));
assert.ok(lightSyntaxThemeSource.includes("tags.function(tags.variableName)"));
assert.ok(lightSyntaxThemeSource.includes("tags.comment"));
assert.ok(lightCodeMirrorSource.includes("lightSyntaxHighlighting"), "The Light syntax palette must be installed in the CodeMirror Light theme.");
assert.ok(lightCodeMirrorSource.includes("oneDark"), "The existing One Dark theme must remain available and unchanged.");
const lightColorTokensSource = read("../src/styles/tokens/colors.css");
function contrastRatio(hex, background = "#ffffff") {
  const luminance = value => {
    const channels = value.match(/[a-f0-9]{2}/gi).map(part => parseInt(part, 16) / 255);
    const linear = channels.map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  };
  const values = [luminance(hex), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
for (const [token, variable] of Object.entries(LIGHT_SYNTAX_COLORS)) {
  const variableName = variable.slice(5, -1);
  const match = lightColorTokensSource.match(new RegExp(variableName.replace(/^--/, "") + ":\\s*(#[a-f0-9]{6})", "i"));
  assert.ok(match, "Missing centralized Light syntax color token: " + token);
  assert.ok(contrastRatio(match[1]) >= 4.5, "Light syntax token " + token + " must meet WCAG AA normal-text contrast on white.");
}
const settingsActionsSource = read("../src/scripts/actions/settings-actions.js");
const settingsControls = {};
["editorSettingLineWrapping", "editorSettingTabSize", "editorSettingIndentUnit", "editorSettingTheme", "settingsButton"].forEach(id => {
  settingsControls[id] = {
    checked: false,
    value: "",
    listeners: {},
    addEventListener(name, handler) { this.listeners[name] = handler; }
  };
});
const storedEditorSettings = new Map();
const settingsApplyCalls = [];
let registeredSettingsHandlers = null;
const settingsWindow = {
  localStorage: {
    getItem(key) { return storedEditorSettings.has(key) ? storedEditorSettings.get(key) : null; },
    setItem(key, value) { storedEditorSettings.set(key, value); }
  },
  AlfaCodeCodeMirror: { DEFAULT_EDITOR_SETTINGS, normalizeEditorSettings },
  AlfaCodeActions: {
    registerGroup(name, handlers) {
      assert.equal(name, "settings");
      registeredSettingsHandlers = handlers;
    }
  },
  AlfaCodeEditorManager: {
    applySettings(value) { settingsApplyCalls.push(value); }
  }
};
const documentElement = {
  dataset: {},
  style: {},
  setAttribute(name, value) { this.dataset[name === "data-theme" ? "theme" : name] = value; }
};
runInNewContext(settingsActionsSource, {
  window: settingsWindow,
  document: {
    documentElement,
    getElementById(id) { return settingsControls[id] || null; }
  },
  console
});
assert.equal(JSON.stringify(registeredSettingsHandlers.get()), JSON.stringify(DEFAULT_EDITOR_SETTINGS));
assert.equal(settingsControls.editorSettingLineWrapping.checked, false);
assert.equal(settingsControls.editorSettingTabSize.value, "4");
assert.equal(settingsControls.editorSettingIndentUnit.value, "2");
assert.equal(settingsControls.editorSettingTheme.value, "dark");
assert.equal(documentElement.dataset.theme, "dark");
assert.equal(documentElement.style.colorScheme, "dark");
const persistedSettings = registeredSettingsHandlers.update({
  values: { lineWrapping: true, tabSize: 8, indentUnit: "\t", theme: "light" }
});
assert.equal(JSON.stringify(persistedSettings), JSON.stringify({
  lineWrapping: true,
  tabSize: 8,
  indentUnit: "\t",
  theme: "light"
}));
assert.equal(storedEditorSettings.get("alfa-code:editor-settings"), JSON.stringify(persistedSettings));
assert.equal(documentElement.dataset.theme, "light");
assert.equal(documentElement.style.colorScheme, "light");
assert.equal(settingsApplyCalls.length, 1, "Changing a preference must immediately apply it to the editor manager.");
assert.equal(JSON.stringify(registeredSettingsHandlers.update({ values: { tabSize: 99 } })), JSON.stringify({
  lineWrapping: true,
  tabSize: 4,
  indentUnit: "\t",
  theme: "light"
}), "Invalid setting values must be normalized to safe defaults.");
assert.ok(read("../src/settings/index.html").includes('id="editorSettingLineWrapping"'));
assert.ok(read("../src/settings/index.html").includes('id="editorSettingTabSize"'));
assert.ok(read("../src/settings/index.html").includes('id="editorSettingIndentUnit"'));
assert.ok(read("../src/settings/index.html").includes('id="editorSettingTheme"'));
assert.ok(read("../src/header/index.html").includes('id="settingsButton"'));
const applicationThemeSource = read("../src/styles/tokens/colors.css") + read("../src/app-shell.html") + read("../src/editors/codemirror/index.js");
assert.ok(applicationThemeSource.includes('html[data-theme="light"]'), "Light application tokens must be centralized.");
assert.ok(applicationThemeSource.includes('html[data-theme="dark"]'), "Dark application theme must be explicit.");
assert.ok(applicationThemeSource.includes('document.documentElement.setAttribute("data-theme"'), "The pre-paint bootstrap must set the stored application theme.");
assert.ok(applicationThemeSource.includes('".cm-panels"'), "Light CodeMirror search panels must use centralized theme styles.");
assert.ok(applicationThemeSource.includes('".cm-tooltip"'), "CodeMirror diagnostics/tooltips must use centralized theme styles.");

const playwrightConfig = read("../playwright.config.mjs");
const playwrightServer = read("../scripts/serve-test.mjs");
const playwrightWebTest = read("../tests/e2e/web/app.web.spec.js");
const playwrightStandaloneTest = read("../tests/e2e/standalone/app.standalone.spec.js");
const playwrightCoreSuite = read("../tests/e2e/support/core-suite.js");
const playwrightWorkflow = read("../.github/workflows/playwright.yml");
const buildWorkflow = read("../.github/workflows/build.yml");
const packageManifest = JSON.parse(read("../package.json"));
const nodeVersion = read("../.nvmrc").trim();
assert.equal(nodeVersion, "26");
assert.equal(packageManifest.engines.node, ">=26.0.0 <27");
assert.equal(packageManifest.devDependencies["@playwright/test"], "1.66.1");
const packageLock = JSON.parse(read("../package-lock.json"));
assert.equal(packageLock.packages[""].engines.node, ">=26.0.0 <27");
assert.equal(packageLock.packages[""].devDependencies["@playwright/test"], "1.66.1");
assert.equal(packageLock.packages["node_modules/@playwright/test"].bin.playwright, "cli.js");
assert.equal(packageLock.packages["node_modules/playwright"].bin.playwright, "cli.js");
assert.equal(packageLock.packages["node_modules/playwright-core"].version, "1.66.1");
assert.equal(packageManifest.scripts["test:e2e"], "playwright test");
assert.equal(packageManifest.scripts["test:e2e:web"], "playwright test --project=web-chromium");
assert.equal(packageManifest.scripts["test:e2e:standalone"], "playwright test --project=standalone-chromium");
assert.ok(playwrightConfig.includes('name: "web-chromium"'));
assert.ok(playwrightConfig.includes('name: "standalone-chromium"'));
assert.ok(playwrightConfig.includes('browserName: "chromium"'));
assert.ok(playwrightConfig.includes('trace: "retain-on-failure"'));
assert.ok(playwrightConfig.includes('screenshot: "only-on-failure"'));
assert.ok(playwrightServer.includes('server.listen(port, "127.0.0.1"'));
assert.ok(playwrightServer.includes('pathname === "/standalone.html"'));
assert.ok(playwrightServer.includes('pathname.startsWith("/assets/")'));
assert.ok(playwrightWebTest.includes("registerAlfaCodeSuite"));
assert.ok(playwrightStandaloneTest.includes("registerAlfaCodeSuite"));
assert.ok(playwrightCoreSuite.includes("HIS-007/HIS-008"));
assert.ok(playwrightCoreSuite.includes("SRH-001/SRH-005/SRH-007"));
assert.ok(playwrightCoreSuite.includes("FMT-001/FMT-002"));
assert.ok(playwrightCoreSuite.includes("FMT-003/FMT-005/FMT-006"));
assert.ok(playwrightCoreSuite.includes("PRV-002"));
assert.ok(playwrightCoreSuite.includes("PST-004/PST-005/PST-006"));
assert.ok(playwrightCoreSuite.includes("PW-SET-001"));
assert.ok(playwrightCoreSuite.includes("externalRequests"));
for (const viewport of ["1440", "1280", "768", "390"]) {
  assert.ok(playwrightCoreSuite.includes("width: " + viewport),
    "Playwright suite must cover the required " + viewport + "px viewport profile.");
}
for (const workflow of [buildWorkflow, playwrightWorkflow, emailWorkflow]) {
  assert.ok(workflow.includes("actions/checkout@v7.0.1"), "Every GitHub workflow must use the current pinned checkout action.");
  assert.ok(workflow.includes("actions/setup-node@v7.2.0"), "Every GitHub workflow must use the current pinned setup-node action.");
  assert.ok(workflow.includes("node-version-file: .nvmrc"), "Every GitHub workflow must read the shared Node.js version file.");
  assert.ok(workflow.includes("check-latest: true"), "Every GitHub workflow must resolve the latest patch of the selected Node.js LTS major.");
}
assert.ok(playwrightWorkflow.includes("actions/cache@v6.1.0"));
assert.ok(playwrightWorkflow.includes("actions/upload-artifact@v7.0.2"));
assert.ok(playwrightWorkflow.includes("node-26-playwright-1.66.1-chromium"));
assert.ok(playwrightWorkflow.includes('      - ".nvmrc"'), "Changing the shared Node.js pin must trigger Playwright CI.");
assert.ok(playwrightWorkflow.includes('      - "scripts/test-actions.mjs"'), "Changing CI contract tests must trigger Playwright CI.");
assert.ok(playwrightWorkflow.includes("npx playwright install --with-deps chromium"));
assert.ok(playwrightWorkflow.includes("npm run test:e2e"));
assert.ok(emailWorkflow.includes("dawidd6/action-send-mail@27bf7a883db6de205849f760badd38a1a3ce0dd0"));
assert.ok(playwrightWorkflow.includes("retention-days: 14"));
process.stdout.write("Action registry, editor, theme, email, and Playwright infrastructure tests passed.\\n");
