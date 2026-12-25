import { syntaxTree } from "@codemirror/language";
import { cssLanguage } from "@codemirror/lang-css";
import { Decoration, ViewPlugin, WidgetType } from "@codemirror/view";

const namedColors = new Set((
  "aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue " +
  "blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk " +
  "crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki " +
  "darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen " +
  "darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue " +
  "dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite " +
  "gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki " +
  "lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow " +
  "lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray " +
  "lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine " +
  "mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen " +
  "mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy " +
  "oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred " +
  "papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue " +
  "saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray " +
  "slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white " +
  "whitesmoke yellow yellowgreen"
).split(/\s+/));

const colorFunction = /^(?:rgba?|hsla?)\(/i;
const hexColor = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
const inlineStylePrefix = ".alfa-color-picker{";

function isColorNode(name, value) {
  const text = value.trim();
  if (name === "ColorLiteral" || name === "Keyword" || name === "ValueName") {
    return hexColor.test(text) || namedColors.has(text.toLowerCase());
  }
  return name === "CallExpression" && colorFunction.test(text);
}

function collectRangesFromTree(tree, source, offset = 0, contentFrom = 0, contentTo = source.length) {
  const ranges = [];
  tree.iterate({
    enter(node) {
      if (node.from < contentFrom || node.to > contentTo) return;
      const value = source.slice(node.from, node.to);
      if (isColorNode(node.name, value)) {
        ranges.push({ from: offset + node.from, to: offset + node.to, value });
      }
    }
  });
  return ranges;
}

export function collectCssColorRanges(state) {
  const source = state.doc.toString();
  return collectRangesFromTree(syntaxTree(state), source);
}

function collectEmbeddedCssRanges(source, offset, wrapDeclarations = false) {
  const parseSource = wrapDeclarations
    ? inlineStylePrefix + source + "}"
    : source;
  const contentFrom = wrapDeclarations ? inlineStylePrefix.length : 0;
  const contentTo = contentFrom + source.length;
  const tree = cssLanguage.parser.parse(parseSource);
  return collectRangesFromTree(
    tree,
    parseSource,
    offset - contentFrom,
    contentFrom,
    contentTo
  );
}

export function collectHtmlColorRanges(state) {
  const ranges = [];

  function visit(node) {
    if (node.name === "Attribute") {
      const name = node.getChild("AttributeName");
      if (name && state.sliceDoc(name.from, name.to).toLowerCase() === "style") {
        const value = node.getChild("AttributeValue") || node.getChild("UnquotedAttributeValue");
        if (value) {
          const quoted = value.name === "AttributeValue";
          const from = value.from + (quoted ? 1 : 0);
          const to = value.to - (quoted ? 1 : 0);
          if (to > from) {
            ranges.push(...collectEmbeddedCssRanges(state.sliceDoc(from, to), from, true));
          }
        }
      }
    } else if (node.name === "StyleSheet" && node.to > node.from) {
      ranges.push(...collectEmbeddedCssRanges(
        state.sliceDoc(node.from, node.to),
        node.from
      ));
    }

    for (let child = node.firstChild; child; child = child.nextSibling) visit(child);
  }

  visit(syntaxTree(state).topNode);
  return ranges.sort((left, right) => left.from - right.from);
}

function hexToRgb(hex) {
  const value = hex.slice(1);
  const expanded = value.length <= 4 ? value.split("").map(part => part + part).join("") : value;
  return {
    red: parseInt(expanded.slice(0, 2), 16),
    green: parseInt(expanded.slice(2, 4), 16),
    blue: parseInt(expanded.slice(4, 6), 16)
  };
}

function alphaFromColor(value) {
  const text = value.trim();
  if (/^transparent$/i.test(text)) return "0";
  if (hexColor.test(text) && (text.length === 5 || text.length === 9)) {
    const alpha = text.length === 5 ? text[4] + text[4] : text.slice(7, 9);
    return alpha.toLowerCase() === "ff" ? null : String(parseInt(alpha, 16) / 255);
  }
  const open = text.indexOf("(");
  if (open < 0 || !text.endsWith(")")) return null;
  const body = text.slice(open + 1, -1);
  if (body.includes("/")) return body.slice(body.lastIndexOf("/") + 1).trim();
  const parts = body.split(",");
  return parts.length === 4 ? parts[3].trim() : null;
}

export function formatCssColorReplacement(original, selectedHex) {
  const normalized = /^#[\da-f]{6}$/i.test(selectedHex) ? selectedHex.toLowerCase() : null;
  if (!normalized) throw new TypeError("The selected color must be a six-digit hexadecimal value.");
  const value = hexToRgb(normalized);
  const alpha = alphaFromColor(original);
  if (alpha !== null) {
    return "rgba(" + value.red + ", " + value.green + ", " + value.blue + ", " + alpha + ")";
  }
  return normalized;
}

function colorToPickerHex(value) {
  if (hexColor.test(value)) {
    const rgb = hexToRgb(value);
    return "#" + [rgb.red, rgb.green, rgb.blue]
      .map(channel => channel.toString(16).padStart(2, "0")).join("");
  }
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.fillStyle = "#000000";
  context.fillStyle = value;
  const normalized = context.fillStyle;
  if (hexColor.test(normalized)) {
    const rgb = hexToRgb(normalized);
    return "#" + [rgb.red, rgb.green, rgb.blue]
      .map(channel => channel.toString(16).padStart(2, "0")).join("");
  }
  const match = normalized.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (!match) return null;
  return "#" + match.slice(1, 4)
    .map(channel => Number(channel).toString(16).padStart(2, "0")).join("");
}

class CssColorSwatch extends WidgetType {
  constructor(from, to, color, className) {
    super();
    this.from = from;
    this.to = to;
    this.color = color;
    this.className = className;
  }

  eq(other) {
    return other instanceof CssColorSwatch &&
      other.from === this.from && other.to === this.to &&
      other.color === this.color && other.className === this.className;
  }

  toDOM(view) {
    const pickerValue = colorToPickerHex(this.color);
    const input = document.createElement("input");
    input.type = "color";
    input.className = this.className;
    input.value = pickerValue || "#000000";
    input.setAttribute("aria-label", "Change CSS color " + this.color);
    input.title = "Change CSS color";
    input.addEventListener("change", () => {
      if (!pickerValue) return;
      const replacement = formatCssColorReplacement(this.color, input.value);
      if (replacement === this.color) return;
      view.dispatch({
        changes: { from: this.from, to: this.to, insert: replacement },
        userEvent: "input.color"
      });
    });
    return input;
  }

  ignoreEvent() {
    return true;
  }
}

function createColorPickerPlugin(collectRanges, className) {
  function buildDecorations(view) {
    const decorations = [];
    for (const range of collectRanges(view.state)) {
      if (!colorToPickerHex(range.value)) continue;
      decorations.push(Decoration.widget({
        widget: new CssColorSwatch(range.from, range.to, range.value, className),
        side: -1
      }).range(range.from));
    }
    return Decoration.set(decorations, true);
  }

  return ViewPlugin.fromClass(class {
    constructor(view) {
      this.decorations = buildDecorations(view);
    }

    update(update) {
      if (update.docChanged || update.viewportChanged) {
        this.decorations = buildDecorations(update.view);
      }
    }
  }, {
    decorations: plugin => plugin.decorations
  });
}

export function createCssColorPicker() {
  return createColorPickerPlugin(collectCssColorRanges, "cm-css-color-swatch");
}

export function createHtmlColorPicker() {
  return createColorPickerPlugin(collectHtmlColorRanges, "cm-html-color-swatch");
}
