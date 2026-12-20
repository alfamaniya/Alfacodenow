# Alfa-Code — Current Capabilities and Prioritized Roadmap

**Repository:** `alfamaniya/Alfacodenow`  
**Branch:** `main`  
**Baseline commit:** `32abbed8dbe5099305b3aeaa0155aa379caba42e`  
**Assessment date:** 2026-12-20

## Assessment rules

- **Present in source** means the relevant implementation exists in the current source. It does not imply successful end-to-end browser testing.
- **Browser-verified** is reserved for behavior exercised in a supported real browser.
- This document is an implementation inventory and roadmap, not permission to change the UI.
- Preserve the existing English UI, layout, dimensions, positions, and order. Any visual or interaction-surface change requires explicit approval.
- Keep the modular and standalone builds working.

## 1. Current capabilities

The following 42 capabilities are present in source. This inventory is not a claim of browser verification.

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

> Error and message forwarding do not mean that a dedicated Console panel exists in the UI.

### 1.3 Import and document input

14. Importing HTML files.
15. Extracting supported inline CSS and simple classic inline JavaScript from imported HTML.
16. Pasting a complete HTML document and extracting supported CSS/JavaScript.
17. Dragging and dropping HTML files.
18. Validating the input file type.
19. Enforcing a 10 MB import size limit.
20. Showing import success and failure notifications.
21. Clearing only the active editor tab or all three tabs after confirmation.

> Extraction is intentionally limited. It does not guarantee lossless handling of every HTML construct, script type, script attribute, execution location, or dependency.

### 1.4 Persistence

22. Automatically saving HTML, CSS, and JavaScript content to LocalStorage.
23. Restoring saved editor content from LocalStorage at application startup or reload.
24. Debouncing persistence writes.
25. Handling storage failures and showing a warning.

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

> **Settings limitation:** the Settings view contains placeholder text only. Navigation exists, but preference/settings controls are not implemented.

### 1.6 Build and project structure

37. Separating the application into modular source components.
38. Centralizing project color tokens in `src/styles/tokens/colors.css`.
39. Generating the web application from modular sources.
40. Generating a standalone HTML build with embedded CSS and JavaScript.
41. Watching source directories and rebuilding automatically when source files change.

## 2. Controls not yet wired to implemented actions

The following controls are present in the interface but have no implemented action handler in the reviewed source:

- Undo
- Redo
- Download
- Reset
- Search
- Help
- Settings button in the header
- Refresh in the Preview
- Run in the Preview
- Copy in the Preview
- Share in the Preview
- Fullscreen in the Preview

The lower-left Settings navigation item and Back to Editor control are separate working navigation controls; they are not the unwired header Settings button.

Sidebar entries such as Projects, Analytics, Reports, Messages, and Notifications remain presentation/navigation placeholders unless separately implemented.

## 3. Prioritized implementation roadmap

Priorities below describe recommended future work. They must not be interpreted as already implemented.

### P1 — Core editor completeness

1. **Undo and Redo**
   - Define history behavior across HTML, CSS, and JavaScript.
   - Support keyboard shortcuts where appropriate.
   - Avoid unbounded history entries for every keystroke.
   - Test across tab switches, imports, and large edits.

2. **Download**
   - Define the output format (complete HTML document and/or separate source files).
   - Preserve document semantics and supported script/style behavior.
   - Test downloaded output in a browser.

3. **Run and Refresh**
   - Define whether Run forces an immediate preview render and whether Refresh reloads the preview frame.
   - Ensure neither action discards editor content.
   - Preserve automatic preview updates unless separately approved.

4. **Reset**
   - Define the difference between restoring the default sample and clearing editor content.
   - Provide a recovery strategy where data loss is possible.
   - Preserve the current visual design.

### P2 — Secondary controls and interaction correctness

5. **Right-sidebar keyboard resize direction**
   - Pointer resizing reverses the horizontal coordinate for the right sidebar, but keyboard ArrowLeft/ArrowRight currently use the same direction for both sidebars.
   - Align key direction with physical movement and test both sidebars, including Home/End bounds.

6. **Copy**
   - Define whether Copy copies the rendered preview, generated HTML, or active editor tab.
   - Provide success/failure feedback.

7. **Fullscreen**
   - Define the target surface (Preview or application workspace).
   - Handle Escape and browser fullscreen failures.

8. **Search**
   - Define search scope and navigation behavior.
   - Do not add or move UI elements without approval.

9. **Help**
   - Document existing editor, import, preview, and keyboard behavior in English.

10. **Header Settings**
    - Decide whether it opens the existing Settings view or a specific section.
    - Reuse the current navigation model.

11. **Share**
    - Define what is shared, hosting, and privacy/security implications.
    - Never upload or publish local code without an explicit user action.

### P3 — Robustness, accessibility, and advanced workflows

12. **Import fidelity**
    - Expand tests for script types/attributes, script order and placement, style media attributes, `noscript`, `template`, comments, and fragment whitespace.
    - Preserve content that cannot safely be extracted.

13. **Preview security**
    - Review iframe isolation and the trust level of user-provided code.
    - Do not broaden iframe permissions without compatibility and security tests.

14. **Persistence resilience**
    - Test quota errors, malformed stored values, browser storage restrictions, and recovery behavior.

15. **Accessibility and responsive behavior**
    - Test keyboard-only use, focus restoration, ARIA state, screen readers, touch interactions, and narrow viewports.
    - Fix demonstrated issues while preserving visual fidelity.

16. **Error observability**
    - Make Import, storage, and preview failures diagnosable.
    - Keep console forwarding distinct from a dedicated Console UI.

17. **Advanced editor capabilities**
    - Consider syntax highlighting, line numbers, formatting, and similar enhancements only after core workflows are stable.

## 4. Actions architecture — verified status on 2026-12-20

The registry and category modules exist:

```text
src/scripts/actions/
  index.js
  ui-actions.js
  editor-actions.js
  file-actions.js
  project-actions.js
  settings-actions.js
```

- `index.js` exposes `window.AlfaCodeActions` with `registerGroup`, `register`, `run`, and `has`.
- **13 actions are currently registered**: 8 in `ui`, 4 in `editor`, and 1 in `file`.
- The `project` and `settings` groups are registered but currently empty.
- The existence of a registered action does not mean that all of its business logic has migrated out of the legacy controller.

### Registered actions and migration depth

| Action | Current status |
| --- | --- |
| `ui:activate-tab` | Complete handler and tab keyboard/click wiring are in `ui-actions.js`. |
| `ui:request-clear` | Clear confirmation and dispatch for the active tab or all tabs are in `ui-actions.js`. |
| `ui:show-settings` | Complete handler and Settings navigation wiring are in `ui-actions.js`. |
| `ui:show-editor` | Complete handler and Back to Editor wiring are in `ui-actions.js`. |
| `ui:toggle-sidebar` | Handler and sidebar state/controller behavior are in `ui-actions.js`. |
| `ui:reveal-sidebar` | Handler and hover reveal behavior are in `ui-actions.js`. |
| `ui:close-sidebar` | Handler and close behavior are in `ui-actions.js`. |
| `ui:close-open-sidebars` | Handler and mobile outside-tap behavior are in `ui-actions.js`. |
| `editor:clear` | Clears the selected editor tab or all tabs, updates Preview, and persists immediately. |
| `editor:buffer-changed` | Complete action schedules preview and persistence in `editor-actions.js`. |
| `editor:paste-html-document` | Complete action parses, inserts, persists, and renders from `editor-actions.js`. |
| `editor:import-html-document` | Complete action applies parsed document contents in `editor-actions.js`. |
| `file:import-html` | Complete file validation, FileReader, and import event handling are in `file-actions.js`. |

### Behavior not yet migrated

- Preview construction/rendering, persistence, HTML splitting, Paste, and imported-document application now live in `src/scripts/actions/editor-actions.js`.
- File validation, FileReader, file-picker, keyboard activation, and drag/drop import handling now live in `src/scripts/actions/file-actions.js`.
- Sidebar state/controllers, width reconciliation, pointer/keyboard resizers, Editor/Preview split resizing, tabs, Settings navigation, Escape handling, and responsive event wiring now live in `src/scripts/actions/ui-actions.js`.
- `src/scripts/editor.js` is a narrow DOM bridge that exposes editor elements, preview frame, and toast display to the action layer.
- `src/scripts/ui-interactions.js` is retained as a build-compatible entry point and contains no controller or event-handler implementation.
- The `project` and `settings` action groups remain empty. Clear is now implemented; the remaining unimplemented controls in section 2 remain unimplemented.

**Migration definition:** an action is considered fully migrated only when its operation is implemented in the appropriate action module. A thin DOM/event adapter may remain, but it must not retain the business operation or simply forward it to a legacy runtime method.

## 5. Verification and completion policy

For each migration or roadmap item:

1. Inspect the current source and dependencies before editing.
2. Define expected behavior and acceptance tests.
3. Implement one coherent unit at a time.
4. Preserve current UI appearance and unrelated behavior.
5. Run syntax checks, modular/standalone builds, and relevant automated tests.
6. Perform browser verification for user-facing behavior when a browser environment is available.
7. Record status as **Implemented**, **Source-present**, **Browser-verified**, **Needs testing**, or **Blocked**.
8. Commit each completed unit to the agreed branch and record its commit reference.

The latest GitHub Actions run for the migration commit (`50662530379`) passed both the modular/standalone build validation and the action registry tests. This is automated CI verification, not a substitute for end-to-end browser testing. No manual browser verification is claimed for the 42 capabilities or the migrated interactions.
