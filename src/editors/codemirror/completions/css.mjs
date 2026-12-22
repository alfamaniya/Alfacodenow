import { cssLanguage } from "@codemirror/lang-css";
import { createSnippetSource } from "./snippets.mjs";

export const cssSnippets = Object.freeze([
  {
    label: "flex-center",
    detail: "Center children with Flexbox",
    template: 'display: flex;\\n\\talign-items: center;\\n\\tjustify-content: center;\\n\\tgap: ${1:1rem};${0}'
  },
  {
    label: "grid-auto",
    detail: "Responsive auto-fit CSS Grid",
    template: 'display: grid;\\n\\tgrid-template-columns: repeat(auto-fit, minmax(${1:16rem}, 1fr));\\n\\tgap: ${2:1rem};${0}'
  },
  {
    label: "media",
    detail: "Responsive media query",
    template: '@media (max-width: ${1:48rem}) {\\n\\t${0}\\n}'
  },
  {
    label: "transition",
    detail: "Reusable transition declaration",
    template: 'transition: ${1:all} ${2:200ms} ${3:ease};${0}'
  },
  {
    label: "visually-hidden",
    detail: "Visually hide content while keeping it accessible",
    template: 'position: absolute;\\n\\twidth: 1px;\\n\\theight: 1px;\\n\\tpadding: 0;\\n\\tmargin: -1px;\\n\\toverflow: hidden;\\n\\tclip: rect(0, 0, 0, 0);\\n\\twhite-space: nowrap;\\n\\tborder: 0;${0}'
  }
]);

export const cssSnippetSource = createSnippetSource(
  cssSnippets,
  ["Comment", "String"]
);

export const cssCompletionExtension = cssLanguage.data.of({
  autocomplete: cssSnippetSource
});
