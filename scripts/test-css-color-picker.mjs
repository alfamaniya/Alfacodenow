import assert from "node:assert/strict";
import { EditorState } from "@codemirror/state";
import { history, redo, undo, undoDepth } from "@codemirror/commands";
import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import {
  collectCssColorRanges,
  collectHtmlColorRanges,
  formatCssColorReplacement
} from "../src/editors/codemirror/color-picker.mjs";

const source = [
  ".card {",
  "  color: #f00;",
  "  background-color: rgb(1, 2, 3);",
  "  border-color: hsl(240, 100%, 50%);",
  "  box-shadow: 0 0 2px rgba(4, 5, 6, 0.5);",
  "  text-decoration-color: hsla(120, 100%, 50%, 0.25);",
  "  outline-color: rebeccapurple;",
  '  --not-a-color: "#fff";',
  "  /* color: red; */",
  "}"
].join("\n");
const state = EditorState.create({ doc: source, extensions: [css()] });
const ranges = collectCssColorRanges(state);
assert.deepEqual(
  ranges.map(range => range.value),
  ["#f00", "rgb(1, 2, 3)", "hsl(240, 100%, 50%)", "rgba(4, 5, 6, 0.5)", "hsla(120, 100%, 50%, 0.25)", "rebeccapurple"],
  "Only CSS color syntax nodes should receive swatches; strings and comments must be ignored."
);
for (const range of ranges) {
  assert.equal(source.slice(range.from, range.to), range.value,
    "Each color range must select exactly the original color token.");
}
assert.equal(formatCssColorReplacement("#f00", "#123456"), "#123456");
assert.equal(
  formatCssColorReplacement("rgba(1, 2, 3, 0.5)", "#123456"),
  "rgba(18, 52, 86, 0.5)",
  "Changing an RGBA color must preserve its alpha channel."
);
assert.equal(
  formatCssColorReplacement("hsla(120, 100%, 50%, 0.25)", "#123456"),
  "rgba(18, 52, 86, 0.25)",
  "Changing an HSLA color must preserve its alpha channel."
);
assert.equal(
  formatCssColorReplacement("hsl(240 100% 50% / 25%)", "#123456"),
  "rgba(18, 52, 86, 25%)",
  "Changing an alpha-bearing modern HSL color must preserve its alpha channel."
);
assert.equal(
  formatCssColorReplacement("#ff000080", "#123456"),
  "rgba(18, 52, 86, 0.5019607843137255)",
  "Changing an alpha-bearing hexadecimal color must preserve its alpha channel."
);
assert.throws(() => formatCssColorReplacement("#f00", "red"), TypeError);

const original = ".card { color: #f00; }";
const historyView = {
  state: EditorState.create({ doc: original, extensions: [css(), history()] })
};
historyView.dispatch = spec => {
  historyView.state = historyView.state.update(spec).state;
};
const colorRange = collectCssColorRanges(historyView.state)[0];
historyView.dispatch({
  changes: { from: colorRange.from, to: colorRange.to, insert: "#123456" },
  userEvent: "input.color"
});
assert.equal(historyView.state.doc.toString(), ".card { color: #123456; }");
assert.equal(undoDepth(historyView.state), 1,
  "A color change must be one CodeMirror history transaction.");
assert.equal(undo(historyView), true);
assert.equal(historyView.state.doc.toString(), original,
  "Undo must restore the exact original CSS color and document.");
assert.equal(redo(historyView), true);
assert.equal(historyView.state.doc.toString(), ".card { color: #123456; }",
  "Redo must restore the selected CSS color.");

process.stdout.write("CSS color picker parser, replacement, alpha preservation, and history tests passed.\n");
