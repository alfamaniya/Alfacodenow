import assert from "node:assert/strict";
import { EditorState } from "@codemirror/state";
import { syntaxTree } from "@codemirror/language";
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


const htmlSource = [
  '<!-- <div style="color: blue"> -->',
  '<div style="color: #f00; background: rgba(1, 2, 3, 0.5)" title="#fff">#abc red</div>',
  '<style>.card { border-color: hsl(240, 100%, 50%); outline-color: rebeccapurple; /* color: red; */ }</style>',
  '<script>const color = "#fff";</script>'
].join("\n");
const htmlState = EditorState.create({ doc: htmlSource, extensions: [html()] });
const htmlNodeNames = [];
syntaxTree(htmlState).iterate({ enter(node) { htmlNodeNames.push(node.name); } });
process.stdout.write("HTML syntax nodes: " + htmlNodeNames.join(", ") + "\\n");
const htmlRanges = collectHtmlColorRanges(htmlState);
assert.deepEqual(
  htmlRanges.map(range => range.value),
  ["#f00", "rgba(1, 2, 3, 0.5)", "hsl(240, 100%, 50%)", "rebeccapurple"],
  "Only CSS colors in style attributes and style blocks should receive HTML swatches."
);
for (const range of htmlRanges) {
  assert.equal(htmlSource.slice(range.from, range.to), range.value,
    "Each embedded HTML color range must select exactly the original CSS token.");
}

const htmlOriginal = '<div style="color: #f00"></div>';
const htmlHistoryView = {
  state: EditorState.create({ doc: htmlOriginal, extensions: [html(), history()] })
};
htmlHistoryView.dispatch = spec => {
  htmlHistoryView.state = htmlHistoryView.state.update(spec).state;
};
const htmlColorRange = collectHtmlColorRanges(htmlHistoryView.state)[0];
htmlHistoryView.dispatch({
  changes: { from: htmlColorRange.from, to: htmlColorRange.to, insert: "#123456" },
  userEvent: "input.color"
});
assert.equal(htmlHistoryView.state.doc.toString(), '<div style="color: #123456"></div>');
assert.equal(undoDepth(htmlHistoryView.state), 1,
  "An HTML embedded color change must be one CodeMirror history transaction.");
assert.equal(undo(htmlHistoryView), true);
assert.equal(htmlHistoryView.state.doc.toString(), htmlOriginal,
  "Undo must restore the exact original HTML color and document.");
assert.equal(redo(htmlHistoryView), true);
assert.equal(htmlHistoryView.state.doc.toString(), '<div style="color: #123456"></div>',
  "Redo must restore the selected HTML color.");

process.stdout.write("CSS and HTML color picker parser, replacement, alpha preservation, and history tests passed.\n");

