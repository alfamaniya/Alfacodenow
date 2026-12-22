import { ifNotIn, snippetCompletion } from "@codemirror/autocomplete";

export function createSnippetSource(definitions, excludedNodes = []) {
  const options = definitions.map((definition) => snippetCompletion(
    definition.template,
    {
      label: definition.label,
      detail: definition.detail,
      type: "text",
      section: "AlfaCode Snippets",
      boost: 20
    }
  ));

  const source = (context) => {
    const match = context.matchBefore(/[A-Za-z][\\w-]*$/);
    if (!match && !context.explicit) return null;
    return {
      from: match ? match.from : context.pos,
      options,
      validFor: /^[\\w-]*$/
    };
  };

  return excludedNodes.length ? ifNotIn(excludedNodes, source) : source;
}
