# Alfa-Code — CodeMirror 6 Capability Inventory and Activation Roadmap

**Repository:** `alfamaniya/Alfacodenow`  
**Branch:** `main`  
**Assessment date:** 2026-12-21  
**Reviewed implementation:** `src/editors/codemirror/index.js`, `src/editors/editor-manager.js`, `src/editors/codemirror/styles.css`, `package.json`, `package-lock.json`, and `scripts/build.mjs`.

## 1. Purpose and scope

This document inventories the main capabilities of the CodeMirror 6 editor platform and records whether each capability is enabled in Alfa-Code's current implementation.

“CodeMirror capabilities” covers the CodeMirror 6 editor core, its official extension packages, language packages, and common integrations. It does not mean every third-party extension in the wider ecosystem. A feature being available in CodeMirror does not mean it is enabled in Alfa-Code.

The status is evaluated from source configuration and dependencies. **Source-enabled does not by itself mean browser-tested or fully exposed through the Alfa-Code UI.**

## 2. Current integration baseline

The current editor factory imports:

- `EditorView` and `basicSetup` from `codemirror`
- `html()` from `@codemirror/lang-html`
- `css()` from `@codemirror/lang-css`
- `javascript()` from `@codemirror/lang-javascript`
- `oneDark` from `@codemirror/theme-one-dark`

The configured extensions are:

1. `basicSetup`
2. The language extension selected for the active HTML, CSS, or JavaScript editor
3. `oneDark`
4. A custom `EditorView.updateListener` that copies document changes into Alfa-Code's textarea bridge

The application creates separate CodeMirror instances for HTML, CSS, and JavaScript. The editor manager synchronizes those instances with the existing textarea buffers and application events.

### Important project constraints

- CodeMirror 6 is the only active editor engine in the current application.
- Keep the standalone build fully offline. New packages must be bundled into the generated assets by the existing esbuild pipeline.
- Keep CodeMirror source modular under `src/editors/codemirror/`.
- Do not change the existing UI layout, dimensions, positions, or control order without explicit approval.
- The UI language remains English.
- A feature that requires a new visible control, panel, or layout change must not be added to the UI without approval. Prefer keyboard commands or integration with existing controls where practical.

## 3. Status definitions

| Status | Meaning |
| --- | --- |
| **Active** | Enabled by the current CodeMirror configuration or language package. |
| **Partially active** | The underlying capability exists, but its workflow, UI integration, or full behavior is incomplete. |
| **Inactive** | Not configured or not integrated in the current CodeMirror implementation. |
| **Not applicable / external** | Not a built-in editor feature; it requires an external service, project integration, or third-party extension. |

## 4. Active capabilities

The following capabilities are enabled through `basicSetup`, the three language packages, the theme, or Alfa-Code's integration code.

### 4.1 Core editing and document model

| Capability | Status | Current behavior |
| --- | --- | --- |
| Text editing and document state | Active | CodeMirror owns the editable document state for each editor instance. |
| Cursor and selection handling | Active | Standard cursor movement and text selection are available. |
| Multiple selections | Active | The basic setup enables multiple selections; advanced multi-cursor workflows are not separately customized. |
| Text insertion and deletion | Active | Standard editor transactions and input handling. |
| Selection drawing | Active | CodeMirror renders editor selections. |
| Drag/drop cursor | Active | The drop cursor extension is part of the basic setup. |
| Rectangular selection | Active | Rectangular selection support is enabled. |
| Crosshair cursor | Active | Crosshair cursor behavior is enabled for rectangular-selection workflows. |
| Input-driven indentation | Active | `indentOnInput` applies language-aware indentation in supported cases. |
| Document change notifications | Active | A custom update listener forwards document changes to Alfa-Code. |
| Separate document buffers | Active | HTML, CSS, and JavaScript use separate editor instances and buffers. |

### 4.2 Navigation, line display, and visual feedback

| Capability | Status | Current behavior |
| --- | --- | --- |
| Line numbers | Active | Enabled by `basicSetup`. |
| Active-line highlight | Active | The current line is highlighted. |
| Active-line gutter highlight | Active | The active line's gutter is highlighted. |
| Special-character highlighting | Active | Special or invisible characters can be marked. |
| Selection-match highlighting | Active | `highlightSelectionMatches` is included in the standard basic setup. |
| Gutter | Active | The editor renders its standard gutter and line-number area. |
| Code folding gutter | Active | Fold controls are available in the gutter where syntax support permits. |
| Basic code folding | Active | Folding support and the standard fold keymap are enabled. |
| Focus indication | Active | CodeMirror focus state is styled by the project's CodeMirror CSS. |
| Scrollable editor content | Active | The editor scroller supports normal document scrolling. |

### 4.3 Editing commands and keyboard behavior

| Capability | Status | Current behavior |
| --- | --- | --- |
| Default keyboard commands | Active | The standard CodeMirror default keymap is included. |
| Undo history engine | Active | The history extension is part of `basicSetup`. |
| Redo history engine | Active | Redo is supported by the history extension and history keymap. |
| Undo/Redo keyboard shortcuts | Active | Standard history key bindings are supplied by CodeMirror. |
| Folding key bindings | Active | Standard fold key bindings are included. |
| Completion key bindings | Active | Standard completion key bindings are included. |
| Close-bracket behavior | Active | Automatic bracket/quote closing is enabled. |
| Bracket matching | Active | Matching brackets are highlighted. |

**UI integration caveat:** the CodeMirror history engine and its keyboard commands are active, but Alfa-Code's separate visible Undo and Redo controls are not connected to CodeMirror history in the reviewed source. The controls therefore must not be described as working Undo/Redo buttons.

### 4.4 Language support and syntax intelligence

| Capability | Status | Current behavior |
| --- | --- | --- |
| HTML language parsing | Active | Enabled through `@codemirror/lang-html`. |
| CSS language parsing | Active | Enabled through `@codemirror/lang-css`. |
| JavaScript language parsing | Active | Enabled through `@codemirror/lang-javascript`. |
| Syntax tree and language-aware editing | Active | The language packages provide parsing and language services supported by their configuration. |
| Syntax highlighting | Active | The basic setup enables the default highlight style; the language packages provide syntax information. |
| HTML tag and attribute completion | Active | HTML language data supplies relevant completion sources. |
| CSS property/value completion | Active | CSS language data supplies relevant completion sources. |
| JavaScript completion | Partially active | Generic autocomplete is enabled; project-specific symbols, runtime globals, and language-server intelligence are not configured. |
| Language-aware indentation | Active | Language packages and the basic setup provide indentation behavior where supported. |
| Nested HTML/CSS/JavaScript parsing | Active | HTML language support recognizes supported embedded language regions. |
| Semantic/type analysis | Inactive | No TypeScript compiler, language server, or semantic analysis service is configured. |

### 4.5 Theme and project integration

| Capability | Status | Current behavior |
| --- | --- | --- |
| One Dark theme | Active | `@codemirror/theme-one-dark` is applied to all three editors. |
| Project editor host styling | Active | `src/editors/codemirror/styles.css` controls host sizing, font, line height, gutters, focus outline, and content padding. |
| Textarea compatibility bridge | Active | The editor manager keeps the hidden textareas synchronized with CodeMirror. |
| Application change events | Active | Editor changes are forwarded through the existing input event path. |
| Offline bundling | Active | The build bundles CodeMirror JavaScript and CSS into local assets and inlines them in the standalone HTML output. |
| Persistent document storage | Partially active | Alfa-Code's application layer persists the editor buffers; CodeMirror itself is not the persistence layer. |
| Live preview integration | Active | The existing application layer receives buffer changes and updates the preview. |

## 5. Inactive or incomplete capabilities

The following capabilities are not configured, or are not fully integrated, in the current CodeMirror setup.

### 5.1 Search and navigation

| Capability | Status | Notes / implementation direction |
| --- | --- | --- |
| Find in current document | Inactive | Add the official `@codemirror/search` search extension and keymap. |
| Replace in current document | Inactive | Use the search package's replace commands and define safe replacement behavior. |
| Find next / previous | Inactive | Provided by the search extension once configured. |
| Search selection / selected text | Inactive | Can be integrated with the search extension. |
| Search across HTML, CSS, and JS tabs | Inactive | Requires an Alfa-Code-level cross-buffer search workflow; CodeMirror's per-editor search alone is not enough. |
| Search history | Inactive | Requires an explicit history policy and UI/command integration. |
| Go to line | Inactive | Add the relevant command and decide how users invoke it without changing the approved layout. |
| Go to matching bracket | Partially active | Bracket matching is active; a dedicated navigation command/workflow is not explicitly configured. |

### 5.2 Diagnostics, linting, and code quality

| Capability | Status | Notes / implementation direction |
| --- | --- | --- |
| Diagnostic infrastructure | Inactive | Add and configure `@codemirror/lint`; the package being present transitively is not the same as enabling diagnostics. |
| Error and warning markers | Inactive | Requires a linter or diagnostic provider. |
| Diagnostic gutter markers | Inactive | Requires diagnostic state and lint extensions. |
| Diagnostic tooltip / detail panel | Inactive | Requires diagnostic integration and a UI decision. |
| JavaScript linting | Inactive | Select and bundle a linter; define supported rules and globals. |
| HTML validation | Inactive | Requires an HTML validator or service; parsing alone is not validation. |
| CSS linting | Inactive | Requires a CSS linter and configuration. |
| Type checking | Inactive | Requires TypeScript or another semantic analysis tool. |
| Accessibility diagnostics | Inactive | Requires a suitable HTML/DOM analysis workflow; it is not supplied by syntax highlighting. |

### 5.3 Formatting and code transformation

| Capability | Status | Notes / implementation direction |
| --- | --- | --- |
| Format document | Inactive | Integrate a formatter such as Prettier or another selected formatter. |
| Format selection | Inactive | Requires formatter range support or a safe range strategy. |
| Format on save | Inactive | Alfa-Code needs a defined save/export event; it must not reformat unexpectedly. |
| Format on paste | Inactive | Requires explicit paste handling and tests. |
| Configurable indentation width | Partially active | Language indentation exists, but no project-level user preference or shared configuration is exposed. |
| Tab size preference | Inactive | Configure editor tab size and decide how it is persisted. |
| Trailing whitespace cleanup | Inactive | Requires a command or formatter rule. |
| Sort imports | Inactive | Requires language-specific transformation tooling. |
| Emmet abbreviation expansion | Inactive | Requires Emmet integration and language-specific activation rules. |
| Markdown formatting | Inactive | No Markdown language package or formatter is configured. |

### 5.4 Completion and developer assistance

| Capability | Status | Notes / implementation direction |
| --- | --- | --- |
| Custom completion sources | Inactive | Add project-specific completion sources for Alfa-Code, browser APIs, and common snippets. |
| Project symbol completion | Inactive | Requires symbol indexing or language-server integration. |
| Snippets | Inactive | Add and configure snippet definitions. |
| Signature help / parameter hints | Inactive | Requires language-service or custom completion support. |
| Hover documentation | Inactive | Requires hover tooltips and documentation sources. |
| Definition navigation | Inactive | Requires symbol resolution or a language server. |
| Find references | Inactive | Requires semantic indexing or language-server support. |
| Rename symbol | Inactive | Requires semantic language tooling; text replacement is not equivalent. |
| Code actions / quick fixes | Inactive | Requires diagnostics and code-action providers. |
| Inline parameter/type hints | Inactive | Requires semantic analysis or a language server. |

### 5.5 Editor presentation and interaction options

| Capability | Status | Notes / implementation direction |
| --- | --- | --- |
| Line wrapping | Inactive | `EditorView.lineWrapping` is not configured. |
| Read-only mode | Inactive | No application-level read-only state is configured. |
| Disabled editing state | Inactive | No editor lock/read-only workflow is exposed. |
| Minimap | Inactive | Not part of the current setup; typically needs a separate extension. |
| Ruler / column guide | Inactive | Requires a dedicated decoration or extension. |
| Bracket colorization | Inactive | Matching is enabled, but nested bracket colorization is not configured. |
| Indent guides | Inactive | No indent-guide extension is configured. |
| Whitespace visualization toggle | Inactive | Special-character highlighting is active, but no user-configurable display toggle exists. |
| Custom editor themes | Inactive | Only One Dark is applied; theme selection is not exposed. |
| Font size / font family preferences | Inactive | CSS currently fixes the editor font styling; no preference workflow is connected. |
| Vim keymap | Inactive | Requires the official Vim package and explicit keymap configuration. |
| Emacs keymap | Inactive | Requires a compatible keymap extension/configuration. |
| Custom keymaps | Inactive | No Alfa-Code-specific command map is configured beyond the defaults. |
| Fullscreen editor mode | Inactive | No CodeMirror fullscreen extension or application workflow is configured. |
| Multiple editor panes / split view | Inactive | The application currently has three language tabs, not multiple independent CodeMirror views for the same document. |

### 5.6 Collaboration, comparison, and external integrations

| Capability | Status | Notes / implementation direction |
| --- | --- | --- |
| Real-time collaboration | Inactive | Requires collaboration infrastructure, shared authority, and network synchronization. |
| Collaborative cursors | Inactive | Requires collaboration state and presence integration. |
| Operational transformation / CRDT sync | Inactive | Requires a collaboration backend or compatible CRDT integration. |
| Git diff view | Inactive | Requires a diff extension and a source of original/current document versions. |
| Merge conflict UI | Inactive | Requires diff/merge logic and conflict resolution behavior. |
| Version history | Inactive | Alfa-Code storage currently persists buffers; it does not provide document revision history. |
| Language Server Protocol (LSP) | Inactive | No language server client or server is configured. |
| Remote code execution | Not applicable / external | Execution belongs to the preview/runtime or a separately designed service, not the CodeMirror editor core. |
| Browser DevTools integration | Not applicable / external | Requires browser/application integration; it is not an editor extension by itself. |
| AI code assistant | Not applicable / external | Requires a separately selected AI provider, permission model, and network workflow. |

## 6. Dependency availability versus activation

The lockfile includes several CodeMirror packages transitively, including autocomplete, commands, language, lint, and search packages. This is a dependency-graph fact, not proof that every package is imported or enabled.

In particular:

- Autocomplete is active because `basicSetup` enables it and the language packages provide language data.
- Linting is not active merely because `@codemirror/lint` appears in the dependency tree.
- Search is not active merely because `@codemirror/search` appears in the dependency tree.
- A formatter, language server, Emmet, minimap, collaboration provider, or Git diff workflow is not activated by installing CodeMirror core.

Before adding a package, inspect whether it is already available transitively and whether a direct dependency should be declared for maintainability. Keep `package.json` and `package-lock.json` consistent.

## 7. Prioritized activation roadmap

Priorities consider daily editing value, user-visible benefit, implementation risk, dependencies, offline compatibility, and the requirement to preserve the existing UI.

### P0 — Complete the capabilities already implied by the current editor

| Order | Capability | Reason | Recommended implementation |
| --- | --- | --- | --- |
| 1 | Connect Undo / Redo controls | The history engine and keyboard shortcuts already exist, but the visible controls are not wired. | Add narrow CodeMirror manager methods for undo/redo and availability state; connect existing controls without moving or redesigning them. Test each language buffer independently. |
| 2 | Document and test keyboard shortcuts | Users can already access several built-in commands, but there is no concise project-level shortcut reference. | Add an English help/reference document first; do not add a new UI panel without approval. |
| 3 | Add Find / Replace | High-value everyday editing capability; the official search package is already in the dependency tree. | Configure `@codemirror/search`, search keymap, selection navigation, and replace commands. Reuse existing UI only if it can support the workflow; otherwise request approval before adding visible UI. |

### P1 — Essential editing intelligence

| Order | Capability | Reason | Recommended implementation |
| --- | --- | --- | --- |
| 4 | Linting and diagnostics | Helps identify syntax and code-quality problems before preview execution. | Start with local/offline HTML, CSS, and JavaScript diagnostics. Define rules and avoid network-dependent validation. |
| 5 | Formatting | Produces consistent readable code and complements the separate language tabs. | Evaluate Prettier or equivalent; bundle locally. Begin with an explicit Format command, then consider format-on-paste/save only after tests. |
| 6 | Line wrapping and indentation preferences | Improves usability for long lines and different coding styles. | Enable wrapping only after deciding the default; make tab size/indent width configurable through the existing settings model. No new visible controls without approval. |
| 7 | Better completion and snippets | Extends the currently active basic autocomplete with useful project-aware assistance. | Add curated offline completion sources and snippets for HTML, CSS, JavaScript, and browser APIs. |

### P2 — Advanced navigation and editor productivity

| Order | Capability | Reason | Recommended implementation |
| --- | --- | --- | --- |
| 8 | Go to line and richer navigation | Useful in larger files. | Add command/key binding and tests; keep the current layout. |
| 9 | Emmet | Speeds up HTML authoring. | Integrate a maintained Emmet adapter and test HTML contexts and abbreviation expansion. |
| 10 | Read-only mode | Useful for viewing generated or protected content. | Expose a manager-level read-only state and define how it interacts with imports and preview. |
| 11 | Vim / Emacs / custom keymaps | Useful for users with established editing habits. | Treat as optional modes; do not replace default shortcuts for everyone. |
| 12 | Indent guides, bracket colorization, ruler | Improves visual navigation in deeply nested code. | Add only if the extension remains lightweight and does not disrupt the current editor styling. |
| 13 | Minimap | Can help navigate very large documents. | Defer until performance and mobile usability are measured; it may consume significant editor width. |

### P3 — Specialized workflows

| Order | Capability | Reason | Recommended implementation |
| --- | --- | --- | --- |
| 14 | Git diff and merge support | Useful for comparing revisions, but requires version/source management beyond the editor. | First define where the baseline revision comes from; then evaluate a CodeMirror diff extension. |
| 15 | Version history | Adds recovery and revision comparison beyond current LocalStorage persistence. | Design an application-level revision model before selecting an editor extension. |
| 16 | LSP / semantic analysis | Enables definitions, references, rename, and deeper diagnostics. | Consider only when Alfa-Code has a clear local/offline language-server strategy. |
| 17 | Collaboration | Enables shared editing but adds networking, identity, synchronization, and conflict concerns. | Defer until a collaboration product requirement and backend are defined. |
| 18 | AI assistance | Potentially useful but introduces provider, privacy, consent, and network requirements. | Treat as a separate product integration, not a core CodeMirror activation task. |

## 8. Recommended implementation sequence

Implement one coherent capability at a time:

1. Establish a baseline test for all three CodeMirror instances and the textarea synchronization bridge.
2. Wire the existing Undo and Redo controls to CodeMirror history without changing their appearance or location.
3. Add regression tests for history isolation across HTML, CSS, and JavaScript, including imports and programmatic buffer replacement.
4. Add Find/Replace commands and tests. Decide the interaction surface before changing the UI.
5. Add offline linting in separate modules, with per-language diagnostics and safe failure handling.
6. Add formatting as an explicit operation. Do not silently reformat user content on every keystroke.
7. Add completion sources and snippets in separate language-specific modules.
8. Consider advanced features only after the preceding features pass tests and the standalone build.

For every implementation unit:

- Inspect the current source, package versions, callers, and tests before editing.
- Keep new CodeMirror extensions modular under `src/editors/codemirror/`.
- Preserve the textarea bridge and application persistence behavior.
- Run `npm test` and `node scripts/build.mjs --once`.
- Verify that the standalone HTML embeds all required CSS and JavaScript and has no external CodeMirror dependency.
- Record automated test results separately from manual browser verification.
- Do not claim browser verification unless it was actually performed.

## 9. Explicit non-goals for this roadmap

The following are not automatic consequences of enabling CodeMirror features:

- Replacing the existing application UI or changing its layout.
- Adding new visible panels, toolbars, buttons, or settings without approval.
- Sending source code to remote services by default.
- Requiring an internet connection for the standalone build.
- Treating syntax highlighting as linting, type checking, or code validation.
- Treating local buffer persistence as version history or backup.
- Treating the preview iframe as a language server or secure execution sandbox without a separate security review.

## 10. Final assessment

Alfa-Code already has a capable CodeMirror 6 foundation: HTML/CSS/JavaScript language support, syntax highlighting, line numbers, history, bracket matching, closing brackets, autocomplete, folding, selection helpers, and a One Dark theme are active through the current setup.

The most important gaps are not the absence of CodeMirror's basic editing engine. They are the missing product integrations around it: visible Undo/Redo controls, Find/Replace workflow, diagnostics, formatting, richer completion, and navigation.

**Recommended first implementation target: connect the existing Undo/Redo controls, then implement Find/Replace, while preserving the current UI and offline standalone build.**
