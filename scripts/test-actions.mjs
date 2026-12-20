import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const registrySource = readFileSync(
  new URL("../src/scripts/actions/index.js", import.meta.url),
  "utf8"
);
const sandbox = { window: {}, console };
runInNewContext(registrySource, sandbox);

const actions = sandbox.window.AlfaCodeActions;
assert.ok(actions, "The global action registry should be created.");
assert.equal(actions.version, 1, "The registry API version should be 1.");

actions.registerGroup("test", {
  sync: context => context.value + 1,
  async: async context => context.value + 2,
  fail: () => {
    throw new Error("expected failure");
  }
});

assert.equal(actions.has("test", "sync"), true);
assert.equal(actions.has("test", "missing"), false);

const syncResult = await actions.run("test", "sync", { value: 41 });
assert.equal(syncResult.ok, true);
assert.equal(syncResult.status, "fulfilled");
assert.equal(syncResult.value, 42);

const asyncResult = await actions.run("test", "async", { value: 40 });
assert.equal(asyncResult.ok, true);
assert.equal(asyncResult.value, 42);

const failureResult = await actions.run("test", "fail");
assert.equal(failureResult.ok, false);
assert.equal(failureResult.error.code, "ACTION_FAILED");
assert.equal(failureResult.error.message, "expected failure");

const missingResult = await actions.run("test", "missing");
assert.equal(missingResult.ok, false);
assert.equal(missingResult.error.code, "ACTION_NOT_FOUND");

const invalidResult = await actions.run("bad:group", "missing");
assert.equal(invalidResult.ok, false);
assert.equal(invalidResult.error.code, "INVALID_ACTION_REFERENCE");

assert.throws(() => actions.registerGroup("test", {}), /already registered/);
assert.throws(() => actions.register("missing", "action", () => {}), /Register the action group/);
assert.throws(() => actions.register("test", "sync", () => {}), /already registered/);

assert.throws(
  () => actions.registerGroup("broken", { valid: () => {}, invalid: true }),
  /must be a function/
);
assert.equal(actions.has("broken", "valid"), false, "Invalid groups must not partially register.");

actions.registerGroup("broken", { valid: () => "ready" });
const recoveredResult = await actions.run("broken", "valid");
assert.equal(recoveredResult.ok, true);
assert.equal(recoveredResult.value, "ready");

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
const uiActionsSource = readFileSync(
  new URL("../src/scripts/actions/ui-actions.js", import.meta.url),
  "utf8"
);
runInNewContext(uiActionsSource, {
  window: sandbox.window,
  document: { querySelector: () => null },
  console
});

const revealSidebarResult = await actions.run("ui", "reveal-sidebar", { side: "left" });
assert.equal(revealSidebarResult.ok, true);
assert.equal(sidebarState.left, true);

sidebarState.left = false;
const toggleSidebarResult = await actions.run("ui", "toggle-sidebar", { side: "left" });
assert.equal(toggleSidebarResult.ok, true);
assert.equal(sidebarState.left, true);

const closeSidebarResult = await actions.run("ui", "close-sidebar", { side: "left" });
assert.equal(closeSidebarResult.ok, true);
assert.equal(sidebarState.left, false);

sidebarState.left = true;
sidebarState.right = true;
const closeOpenSidebarsResult = await actions.run("ui", "close-open-sidebars");
assert.equal(closeOpenSidebarsResult.ok, true);
assert.equal(sidebarState.left, false);
assert.equal(sidebarState.right, false);
assert.equal(closeOpenSidebarsResult.value.closed.length, 2);

const runtimeCalls = [];
sandbox.window.AlfaCodeEditorRuntime = {
  schedulePreview: () => runtimeCalls.push("schedule"),
  persist: () => runtimeCalls.push("persist"),
  readHtmlFile: file => {
    runtimeCalls.push("file:" + file.name);
    return file.name;
  },
  isFullDocument: text => /<html\b/i.test(text),
  pasteHTMLDocument: (text, start, end) => {
    runtimeCalls.push("paste:" + start + ":" + end);
    return { inserted: text.length };
  }
};

const fakeEditorElement = makeElement();
fakeEditorElement.selectionStart = 4;
fakeEditorElement.selectionEnd = 6;
const editorActionsSource = readFileSync(
  new URL("../src/scripts/actions/editor-actions.js", import.meta.url),
  "utf8"
);
runInNewContext(editorActionsSource, {
  window: sandbox.window,
  document: { querySelector: () => fakeEditorElement },
  console
});

const bufferResult = await actions.run("editor", "buffer-changed", { target: {} });
assert.equal(bufferResult.ok, true);
assert.equal(runtimeCalls.join(","), "schedule,persist");

let pastePrevented = false;
const pasteText = "<html><body>sample</body></html>";
const pasteResult = await fakeEditorElement.listeners.paste({
  clipboardData: { getData: () => pasteText },
  preventDefault() { pastePrevented = true; }
});
assert.equal(pastePrevented, true);
assert.equal(pasteResult.ok, true);
assert.equal(runtimeCalls.at(-1), "paste:4:6");

const eventHandlers = {};
function makeElement() {
  return {
    value: "",
    listeners: {},
    classList: {
      add() {},
      remove() {}
    },
    addEventListener(name, handler) {
      this.listeners[name] = handler;
    },
    click() {
      this.clicked = true;
    }
  };
}
const importFileElement = makeElement();
const importButtonElement = makeElement();
const htmlEditorElement = makeElement();
const fakeDocument = {
  getElementById(id) {
    if (id === "importFile") return importFileElement;
    if (id === "importBtn") return importButtonElement;
    return null;
  },
  querySelector() {
    return htmlEditorElement;
  },
  addEventListener(name, handler) {
    eventHandlers[name] = handler;
  }
};

const fileActionsSource = readFileSync(
  new URL("../src/scripts/actions/file-actions.js", import.meta.url),
  "utf8"
);
runInNewContext(fileActionsSource, {
  window: sandbox.window,
  document: fakeDocument,
  console
});

assert.equal(actions.has("file", "import-html"), true);
const selectedFile = { name: "selected.html" };
const inputTarget = { files: [selectedFile], value: "selected.html" };
const importResult = await importFileElement.listeners.change({ target: inputTarget });
assert.equal(importResult.ok, true);
assert.equal(inputTarget.value, "");
assert.equal(runtimeCalls.at(-1), "file:selected.html");

let dropPrevented = false;
const droppedFile = { name: "dropped.html" };
const dropResult = await eventHandlers.drop({
  dataTransfer: { files: [droppedFile] },
  preventDefault() { dropPrevented = true; }
});
assert.equal(dropPrevented, true);
assert.equal(dropResult.ok, true);
assert.equal(runtimeCalls.at(-1), "file:dropped.html");

process.stdout.write("Action registry and editor/file action tests passed.\n");
