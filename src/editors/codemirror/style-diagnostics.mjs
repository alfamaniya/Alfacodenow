import { ensureSyntaxTree, syntaxTree } from "@codemirror/language";
import { linter } from "@codemirror/lint";

function visit(node, ancestors, callback) {
  if (!node) return;
  callback(node, ancestors);
  const nextAncestors = ancestors.concat(node);
  for (let child = node.firstChild; child; child = child.nextSibling) {
    visit(child, nextAncestors, callback);
  }
}

function addWarning(result, source, from, to, message, documentLength) {
  let start = Math.max(0, Math.min(documentLength, from));
  let end = Math.max(start, Math.min(documentLength, to));
  if (start === end) {
    if (end < documentLength) end++;
    else start = Math.max(0, start - 1);
  }
  if (start === end) return;
  result.push({
    from: start,
    to: end,
    severity: "warning",
    source,
    message
  });
}

function hasUnescapedQuote(value, quote) {
  let escaped = false;
  for (const character of value) {
    if (escaped) {
      escaped = false;
    } else if (character === "\\") {
      escaped = true;
    } else if (character === quote) {
      return true;
    }
  }
  return false;
}

function quoteWarning(node, source, document, label) {
  const raw = document.slice(node.from, node.to);
  if (!raw.startsWith("'") || !raw.endsWith("'")) return null;
  const content = raw.slice(1, -1);
  // Keep the existing double-quote convention, but don't recommend a
  // conversion when the string already contains a double quote.
  if (hasUnescapedQuote(content, '"')) return null;
  return {
    from: node.from,
    to: Math.min(node.to, node.from + 1),
    source,
    message: label + " uses single quotes; use double quotes for consistency."
  };
}

function collectJavaScriptWarnings(tree, document, result) {
  const source = "AlfaCode JavaScript style";
  const definitions = [];
  const references = [];

  visit(tree.topNode, [], (node, ancestors) => {
    if (node.name === "VariableDefinition" &&
        ancestors.some(parent => parent.name === "VariableDeclaration")) {
      const declaration = [...ancestors].reverse().find(parent => parent.name === "VariableDeclaration");
      const exported = ancestors.some(parent => parent.name === "ExportDeclaration");
      if (!exported) definitions.push({ node, declaration, name: document.slice(node.from, node.to) });
    }
    if (node.name === "VariableName") {
      references.push({ from: node.from, to: node.to, name: document.slice(node.from, node.to) });
    }
  });

  for (const definition of definitions) {
    if (!definition.name || definition.name.startsWith("_")) continue;
    const used = references.some(reference =>
      reference.name === definition.name &&
      !(reference.from >= definition.node.from && reference.to <= definition.node.to)
    );
    if (!used) {
      addWarning(
        result,
        source,
        definition.node.from,
        definition.node.to,
        "Unused variable '" + definition.name + "'. Prefix the name with '_' to mark it as intentionally unused.",
        document.length
      );
    }
  }

  visit(tree.topNode, [], (node, ancestors) => {
    if (node.name === "String") {
      const warning = quoteWarning(node, source, document, "JavaScript string");
      if (warning) addWarning(result, source, warning.from, warning.to, warning.message, document.length);
    }

    if (node.name === "VariableDeclaration" || node.name === "ExpressionStatement") {
      const inForHeader = node.name === "VariableDeclaration" &&
        ancestors.some(parent => parent.name === "ForSpec");
      if (inForHeader) return;
      const raw = document.slice(node.from, node.to).trimEnd();
      if (raw && !raw.endsWith(";")) {
        addWarning(
          result,
          source,
          Math.max(node.from, node.to - 1),
          node.to,
          "Missing semicolon at the end of this JavaScript statement.",
          document.length
        );
      }
    }
  });
}

function skipCSSWhitespaceAndComments(document, position) {
  let index = position;
  while (index < document.length) {
    if (/\\s/.test(document[index])) {
      index++;
    } else if (document.startsWith("/*", index)) {
      const end = document.indexOf("*/", index + 2);
      index = end < 0 ? document.length : end + 2;
    } else {
      break;
    }
  }
  return index;
}

function collectCSSWarnings(tree, document, result) {
  const source = "AlfaCode CSS style";
  const declarationsByRule = new Map();

  visit(tree.topNode, [], (node, ancestors) => {
    if (node.name === "StringLiteral") {
      const warning = quoteWarning(node, source, document, "CSS string");
      if (warning) addWarning(result, source, warning.from, warning.to, warning.message, document.length);
    }

    if (node.name !== "Declaration") return;
    const rule = [...ancestors].reverse().find(parent => parent.name === "RuleSet");
    if (!rule) return;
    const property = node.firstChild;
    if (!property || (property.name !== "PropertyName" && property.name !== "VariableName")) return;
    const name = document.slice(property.from, property.to).toLowerCase();
    if (!declarationsByRule.has(rule)) declarationsByRule.set(rule, new Map());
    const properties = declarationsByRule.get(rule);
    if (properties.has(name)) {
      addWarning(
        result,
        source,
        property.from,
        property.to,
        "Duplicate CSS property '" + name + "' in this rule.",
        document.length
      );
    } else {
      properties.set(name, property);
    }

    const next = skipCSSWhitespaceAndComments(document, node.to);
    const rawDeclaration = document.slice(node.from, node.to).trimEnd();
    const terminated = rawDeclaration.endsWith(";") ||
      (rawDeclaration.endsWith("}") && rawDeclaration.slice(0, -1).trimEnd().endsWith(";"));
    if (!terminated && ((next < document.length && document[next] === "}") || rawDeclaration.endsWith("}"))) {
      addWarning(
        result,
        source,
        Math.max(node.from, node.to - 1),
        node.to,
        "Add a trailing semicolon after the final CSS declaration.",
        document.length
      );
    }
  });
}

function collectHTMLWarnings(tree, document, result) {
  const source = "AlfaCode HTML style";
  const attributesByTag = new Map();

  visit(tree.topNode, [], (node, ancestors) => {
    if (node.name === "UnquotedAttributeValue") {
      addWarning(
        result,
        source,
        node.from,
        node.to,
        "Quote this HTML attribute value with double quotes.",
        document.length
      );
    }

    if (node.name === "AttributeValue") {
      const warning = quoteWarning(node, source, document, "HTML attribute value");
      if (warning) addWarning(result, source, warning.from, warning.to, warning.message, document.length);
    }

    if (node.name !== "AttributeName") return;
    const tag = [...ancestors].reverse().find(parent => parent.name === "OpenTag");
    if (!tag) return;
    const name = document.slice(node.from, node.to).toLowerCase();
    if (!attributesByTag.has(tag)) attributesByTag.set(tag, new Map());
    const attributes = attributesByTag.get(tag);
    if (attributes.has(name)) {
      addWarning(
        result,
        source,
        node.from,
        node.to,
        "Duplicate HTML attribute '" + name + "' on the same element.",
        document.length
      );
    } else {
      attributes.set(name, node);
    }
  });
}

export function collectStyleDiagnostics(tree, document, language) {
  if (!tree || typeof document !== "string" || !document.length) return [];
  const result = [];
  if (language === "js") collectJavaScriptWarnings(tree, document, result);
  else if (language === "css") collectCSSWarnings(tree, document, result);
  else if (language === "html") collectHTMLWarnings(tree, document, result);

  return result
    .map(item => ({
      from: item.from,
      to: item.to,
      severity: "warning",
      source: item.source,
      message: item.message
    }))
    .sort((a, b) => a.from - b.from || a.to - b.to);
}

export function createStyleDiagnostics(language) {
  return linter(view => {
    const state = view.state;
    const tree = ensureSyntaxTree(state, state.doc.length, 50) || syntaxTree(state);
    return collectStyleDiagnostics(tree, state.doc.toString(), language);
  }, { delay: 750 });
}
