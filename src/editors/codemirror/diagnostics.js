import { ensureSyntaxTree, syntaxTree } from "@codemirror/language";
import { linter } from "@codemirror/lint";

const languageNames = {
  html: "HTML",
  css: "CSS",
  js: "JavaScript"
};

export function collectParserDiagnostics(tree, documentLength, language) {
  if (!tree || !Number.isInteger(documentLength) || documentLength <= 0) return [];

  const label = languageNames[language] || String(language || "Code");
  const diagnostics = [];
  const seen = new Set();

  tree.iterate({
    enter(node) {
      if (!node.type || !node.type.isError) return;

      let from = Math.max(0, Math.min(documentLength, node.from));
      let to = Math.max(from, Math.min(documentLength, node.to));

      // Lezer may report a zero-width error at EOF. Expand it to the
      // nearest existing character so CodeMirror can visibly mark it.
      if (from === to) {
        if (to < documentLength) {
          to += 1;
        } else {
          from = Math.max(0, from - 1);
        }
      }
      if (from === to) return;

      const key = from + ":" + to;
      if (seen.has(key)) return;
      seen.add(key);

      diagnostics.push({
        from,
        to,
        severity: "error",
        source: "AlfaCode syntax parser",
        message: label + " syntax error reported by the language parser."
      });
    }
  });

  return diagnostics.sort((a, b) => a.from - b.from || a.to - b.to);
}

export function createSyntaxDiagnostics(language) {
  return linter(view => {
    const state = view.state;
    const tree = ensureSyntaxTree(state, state.doc.length, 50) || syntaxTree(state);
    return collectParserDiagnostics(tree, state.doc.length, language);
  });
}
