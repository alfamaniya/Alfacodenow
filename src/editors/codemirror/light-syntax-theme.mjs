import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";

// Semantic Light-theme colors are intentionally dark enough for a white editor
// background while retaining distinct language-token categories.
export const LIGHT_SYNTAX_COLORS = Object.freeze({
  text: "#1f2937",
  tag: "#166534",
  delimiter: "#374151",
  attribute: "#6b21a8",
  string: "#9f1239",
  comment: "#475569",
  property: "#1d4ed8",
  selector: "#0f766e",
  keyword: "#7e22ce",
  number: "#92400e",
  type: "#115e59"
});

const lightHighlightStyle = HighlightStyle.define([
  { tag: tags.tagName, color: LIGHT_SYNTAX_COLORS.tag },
  { tag: tags.angleBracket, color: LIGHT_SYNTAX_COLORS.delimiter },
  { tag: tags.attributeName, color: LIGHT_SYNTAX_COLORS.attribute },
  { tag: [tags.attributeValue, tags.string, tags.special(tags.string)], color: LIGHT_SYNTAX_COLORS.string },
  { tag: [tags.comment, tags.lineComment, tags.blockComment, tags.docComment], color: LIGHT_SYNTAX_COLORS.comment },
  { tag: tags.propertyName, color: LIGHT_SYNTAX_COLORS.property },
  { tag: [tags.className, tags.labelName], color: LIGHT_SYNTAX_COLORS.selector },
  { tag: [tags.keyword, tags.controlKeyword, tags.definitionKeyword, tags.moduleKeyword], color: LIGHT_SYNTAX_COLORS.keyword },
  { tag: [tags.number, tags.integer, tags.float, tags.bool, tags.null], color: LIGHT_SYNTAX_COLORS.number },
  { tag: [tags.typeName, tags.namespace], color: LIGHT_SYNTAX_COLORS.type },
  { tag: tags.operator, color: LIGHT_SYNTAX_COLORS.delimiter },
  { tag: [tags.punctuation, tags.separator], color: LIGHT_SYNTAX_COLORS.delimiter },
  { tag: tags.function(tags.variableName), color: LIGHT_SYNTAX_COLORS.property }
]);

export const lightSyntaxHighlighting = syntaxHighlighting(lightHighlightStyle);
