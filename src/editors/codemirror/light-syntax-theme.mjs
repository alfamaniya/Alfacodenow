import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";

// Semantic Light-theme colors are intentionally dark enough for a white editor
// background while retaining distinct language-token categories.
export const LIGHT_SYNTAX_COLORS = Object.freeze({
  text: "var(--c-editor-light-syntax-text)",
  tag: "var(--c-editor-light-syntax-tag)",
  delimiter: "var(--c-editor-light-syntax-delimiter)",
  attribute: "var(--c-editor-light-syntax-attribute)",
  string: "var(--c-editor-light-syntax-string)",
  comment: "var(--c-editor-light-syntax-comment)",
  property: "var(--c-editor-light-syntax-property)",
  selector: "var(--c-editor-light-syntax-selector)",
  keyword: "var(--c-editor-light-syntax-keyword)",
  number: "var(--c-editor-light-syntax-number)",
  type: "var(--c-editor-light-syntax-type)"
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
