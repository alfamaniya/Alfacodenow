# Alfa-Code — Current Capabilities and Prioritized Roadmap

**Repository:** `alfamaniya/Alfacodenow`  
**Branch:** `main`  
**Baseline commit:** `8cd619193ff6c7b5e6e3501ca9a8bfb4b154b1b8`  
**Assessment date:** 2026-12-20

## Assessment rules

- **Present in source** means the current source code contains the relevant implementation. It does not imply that the feature has passed an end-to-end browser test.
- **Runtime verified** must be used only after the feature has been exercised in a real supported browser.
- This document is an inventory and implementation plan, not permission to change the UI.
- Preserve the existing UI language (English), layout, dimensions, positions, and order. Any visual or interaction-surface change requires explicit approval.
- Keep implementation modular and preserve both web and standalone builds.

## 1. Current capabilities

The following capabilities were identified in the source during the current project review. They are classified as **present in source; browser verification is not claimed here**.

### 1.1 Code editing
1. HTML editing.
2. CSS editing.
3. JavaScript editing.
4. Separate HTML, CSS, and JavaScript tabs.
5. Switching between the three editor tabs.
6. Saving and restoring the active tab after refresh.
7. Providing default sample content.

### 1.2 Live preview and execution
8. Automatically updating the preview when editor content changes.
9. Rendering the result in a separate iframe.
10. Executing user-authored JavaScript in the preview context.
11. Injecting the project's default color tokens into the preview.
12. Reporting preview execution errors.
13. Forwarding iframe console messages (log, info, warn, and error) and relevant runtime errors to the parent page.

> The source contains error and message forwarding. This should not be interpreted as confirmation that a complete, dedicated Console panel is available in the UI.

### 1.3 Import and document input
14. Importing HTML files.
15. Extracting supported inline CSS and simple classic inline JavaScript from imported HTML.
16. Pasting a complete HTML document and extracting supported CSS/JavaScript.
17. Dragging and dropping HTML files.
18. Validating the input file type.
19. Enforcing a 10 MB import size limit.
20. Showing import success and failure notifications.

> Extraction is intentionally limited. It does not guarantee lossless handling of every HTML construct, script type, script attribute, execution location, or dependency. Consult the consolidated code review before extending this behavior.

### 1.4 Persistence
21. Automatically saving HTML, CSS, and JavaScript content to LocalStorage.
22. Restoring saved editor content from LocalStorage when the application starts or reloads.
23. Debouncing persistence writes.
24. Handling storage failures and showing a warning.

### 1.5 UI and navigation interactions
25. Opening and closing the left sidebar.
26. Opening and closing the right sidebar.
27. Opening sidebars on desktop hover.
28. Pinning sidebars open by clicking.
29. Resizing the sidebars.
30. Resizing the Editor/Preview split.
31. Persisting sidebar dimensions and the Editor/Preview split ratio.
32. Resetting a divider's dimensions by double-clicking it.
33. Supporting keyboard interaction for sidebar controls and resize separators.
34. Closing sidebars with Escape and, on mobile, by touching outside.
35. Navigating from the editor to Settings using the lower-left navigation item.
36. Returning from Settings to the editor using the Back to Editor control.

> **Settings limitation:** the Settings view currently contains only placeholder text ("Settings options will be added here."). Navigation works, but actual preference/settings controls are not implemented.

### 1.6 Build and project structure
37. Separating the application into modular source components.
38. Centralizing project color tokens in `src/styles/tokens/colors.css`.
39. Generating the web application from the modular sources.
40. Generating a standalone HTML build with embedded CSS and JavaScript.
41. Watching source directories and rebuilding automatically when source files change.

## 2. Controls identified as not yet wired to actions

The following controls were identified as lacking an implemented action handler in the reviewed source. Their presence in the UI must not be described as a working feature:

- Undo
- Redo
- Download
- Clear
- Reset
- Search
- Help
- Settings button in the header
- Refresh in the Preview
- Run in the Preview
- Copy in the Preview
- Share in the Preview
- Fullscreen in the Preview

The lower-left Settings navigation and the Back to Editor control are separate from the unwired header Settings button and are present in source as navigation behavior.

Sidebar entries such as Projects, Analytics, Reports, Messages, and Notifications are currently presentation/navigation placeholders unless a separate implementation is added.

## 3. Prioritized implementation roadmap

Priorities are based on the application's core purpose, user impact, and the dependency of later features on reliable editor behavior. They are recommendations for sequencing, not a claim that the work has already been implemented.

### P1 — Core editor completeness

Implement and test the controls that directly affect editing, execution, and getting code out of the application.

1. **Undo and Redo**
   - Define history behavior across HTML, CSS, and JavaScript.
   - Support keyboard shortcuts where appropriate.
   - Avoid recording every keystroke as an unbounded history entry.
   - Test undo/redo across tab switches, imports, and large edits.

2. **Download**
   - Define the expected output (complete HTML document and/or separate source files).
   - Preserve the current document semantics and supported script/style behavior.
   - Test downloaded output in a browser.

3. **Run and Refresh**
   - Define whether Run forces an immediate preview render and whether Refresh reloads the preview frame.
   - Ensure these actions do not discard editor content.
   - Keep the existing automatic preview behavior unless a separate product decision changes it.

4. **Clear and Reset**
   - Define the difference between clearing editor content and restoring the default sample.
   - Add a clear confirmation or recovery strategy where data loss is possible.
   - Keep the current visual design unless UI changes are explicitly approved.

### P2 — Secondary controls and workflow completion

5. **Correct keyboard resizing direction for the right sidebar**
   - The shared resize handler currently applies ArrowLeft as a decrease and ArrowRight as an increase for both sidebars.
   - Pointer resizing reverses the horizontal coordinate for the right sidebar, but keyboard resizing does not reverse the key direction.
   - Align keyboard behavior with the right sidebar's physical resize direction and add keyboard tests for both sidebars, including Home/End bounds.

6. **Copy**
   - Define whether Copy copies the rendered preview, the generated HTML, or the active editor tab.
   - Provide clear success/failure feedback.

7. **Fullscreen**
   - Define the target surface (Preview or application workspace).
   - Support Escape and browser fullscreen failures gracefully.

8. **Search**
   - Define search scope (active tab or all editor contents) and navigation behavior.
   - Avoid adding or moving UI elements without approval.

9. **Help**
   - Provide concise documentation for existing editor, import, preview, and keyboard behavior.
   - Keep all user-facing help text in English.

10. **Header Settings**
   - Decide whether it should open the existing Settings view or a specific settings section.
   - Reuse the existing Settings navigation rather than creating a second navigation model.

11. **Share**
    - Define what is shared, how it is hosted, and the privacy/security implications before implementation.
    - Do not imply that local code is uploaded or publicly accessible without an explicit user action.

### P3 — Robustness, accessibility, and advanced workflows

12. **Import fidelity**
    - Expand tests for script types and attributes, script order and placement, style media attributes, `noscript`, `template`, comments, and fragment whitespace.
    - Preserve content that cannot be safely extracted rather than silently changing it.
    - Refer to `docs/code-review/CONSOLIDATED-REVIEW.md` for known findings and their recorded status.

13. **Preview security**
    - Perform a threat-model review of iframe isolation and the trust level of user-provided code.
    - Do not weaken or broaden iframe permissions without compatibility and security tests.

14. **Persistence resilience**
    - Test quota errors, malformed stored values, browser storage restrictions, and recovery behavior.
    - Make it clear when content could not be saved.

15. **Accessibility and responsive behavior**
    - Test keyboard-only operation, focus restoration, ARIA state, screen readers, touch interactions, and narrow viewports.
    - Fix only demonstrated issues and preserve visual fidelity.

16. **Error observability**
    - Make Import, storage, and preview failures diagnosable.
    - Keep console forwarding distinct from a dedicated Console UI feature.

17. **Advanced editor capabilities**
    - Consider syntax highlighting, line numbers, formatting, and other editor enhancements only after core workflows are stable.
    - Treat these as product features, not existing capabilities.

## 4. Current Actions architecture status

The action registry structure has been created:

```text
src/scripts/actions/
  index.js
  ui-actions.js
  editor-actions.js
  file-actions.js
  project-actions.js
  settings-actions.js
```

- `index.js` provides the central `window.AlfaCodeActions` registry with `registerGroup`, `register`, `run`, and `has`.
- The five category modules currently register empty groups.
- Existing UI/editor/import behavior has **not yet been fully migrated** into these action modules.
- The existence of the registry does not mean the unwired controls listed above have become functional.

## 5. Completion and verification policy

For each roadmap item:

1. Inspect the current source and its dependencies before changing code.
2. Define the expected behavior and acceptance tests first.
3. Implement one coherent feature at a time.
4. Preserve existing UI appearance and behavior outside the approved scope.
5. Run syntax/build checks and relevant automated tests.
6. Perform browser verification for user-facing behavior when a browser test environment is available.
7. Record the result as one of: **Implemented**, **Source-present**, **Browser-verified**, **Needs testing**, or **Blocked**.
8. Commit each completed change to the agreed branch and record the commit reference.

**Important:** A source-code inventory is not a substitute for runtime testing. Do not mark a feature browser-verified until it has actually been exercised in a supported browser.


## 6. Source audit corrections — 2026-12-20

A second pass compared this inventory against the current source files on `main`, including `src/scripts/editor.js`, `src/scripts/ui-interactions.js`, the component HTML files, the Actions modules, and `scripts/build.mjs`.

### Confirmed corrections and clarifications

- The active editor tab and editor buffers are restored during application initialization from LocalStorage; they are not restored by a separate in-app session-resume workflow.
- The Settings navigation works, but the Settings view itself is still a placeholder and does not yet contain functional settings controls.
- The right sidebar's keyboard resize direction is inconsistent with its pointer resize direction: ArrowLeft/ArrowRight are handled identically for both sides, while pointer coordinates are reversed for the right sidebar. This is a source-visible issue and should be fixed/tested as a P2 accessibility/interaction task.
- Import extraction is deliberately conservative: one un-attributed style element may be extracted; one bare inline classic script may be extracted; multiple or attributed script/style elements are retained in HTML. This behavior preserves more original semantics, but it is not full-fidelity round-trip support.
- Drag-and-drop handling listens at document level and passes the first dropped file to the same HTML type/size validation as file-picker import. The textarea-specific drag styling is only applied when dragging over the HTML textarea.
- The Actions registry and five category modules exist, but the category modules register empty groups. Existing editor, import, preview, and UI handlers remain in their current controller files; the registry is not yet the implementation layer for those actions.

### Source presence vs. runtime verification

This pass was a static source review. It did not execute the application in Chrome, Firefox, Safari, or a mobile browser. Therefore all 41 inventory entries remain **source-present claims**, not end-to-end browser-verified claims. In particular, pointer/keyboard resizing, drag-and-drop, LocalStorage recovery, iframe messaging, import round-trips, and responsive behavior still require browser acceptance tests.
