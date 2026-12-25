import { snippetCompletion } from "@codemirror/autocomplete";
import { ensureSyntaxTree, syntaxTree } from "@codemirror/language";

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

  if (!excludedNodes.length) return source;
  const excluded = new Set(excludedNodes);

  return (context) => {
    // The parser may still expose the previous tree immediately after a
    // transaction. Parse through the cursor before checking excluded contexts.
    const tree = ensureSyntaxTree(context.state, context.pos, 100) || syntaxTree(context.state);
    let node = tree.resolveInner(context.pos, -1);
    while (node) {
      if (excluded.has(node.name)) return null;
      node = node.parent;
    }
    return source(context);
  };
}
