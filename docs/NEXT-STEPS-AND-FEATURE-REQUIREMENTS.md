# Alfa-Code — Continuation Plan and Feature Requirements

**Repository:** `alfamaniya/Alfacodenow`  
**Primary branch:** `main`  
**Baseline commit:** `5a42d87d71f4e42fe89ffdddf8dda4ce42c26681`  
**Baseline date:** 2026-12-20  
**Purpose:** Handoff document for continuing development in a new conversation or work session.

---

## 1. Non-negotiable project rules

1. All user-facing UI text must remain in English.
2. Do not change the existing UI layout, dimensions, positions, spacing, or order without the user's explicit approval.
3. Prefer internal implementation and architecture changes that preserve current visible behavior.
4. Keep features modular. Implement source changes under `src/`; do not edit generated output as the primary source.
5. Keep both build targets working:
   - Modular web application.
   - Single-file offline standalone build at `dist/Alfa-Code-standalone.html`.
6. Preserve editor content, active tab, and user data during feature transitions and refreshes unless the user explicitly requests destructive behavior.
7. Inspect actual source and dependencies before changing code. Do not report assumptions as verified defects.
8. Work in small, testable units. Run relevant tests and builds after each unit.
9. Commit completed changes to `main` when authorized. Report the exact commit SHA and CI/deployment state.
10. Distinguish source implementation, automated test success, and real-browser verification. Never claim browser verification unless it was actually performed.

## 2. Current project baseline

### 2.1 Application features present in source

- HTML, CSS, and JavaScript editing in separate tabs.
- Simple Editor and CodeMirror 6 engine switching.
- Editor content and active-tab persistence.
- Live iframe preview and user JavaScript execution in the preview context.
- Preview runtime and console-message forwarding.
- HTML import from file, paste, and drag/drop.
- Supported inline CSS and classic inline JavaScript extraction from imported HTML.
- Import type validation, 10 MB size limit, and user notifications.
- Clear active tab / clear all tabs with confirmation.
- Left and right sidebars, hover reveal, pinning, resizing, and persisted dimensions.
- Resizable Editor/Preview split.
- Settings view navigation (the view itself still contains placeholder content).
- Modular source build and offline standalone build.
- Centralized color tokens in `src/styles/tokens/colors.css`.
- Central action registry in `src/scripts/actions/`.

These are source-level capabilities. Their presence does not imply that every behavior has been manually verified in a real browser.

### 2.2 Build, release, and cache handling

- `node scripts/build.mjs`: build once, then watch source files and rebuild automatically.
- `node scripts/build.mjs --once`: one build and exit.
- Release version base is maintained in `package.json`.
- GitHub Actions provides the increasing build number and UTC build timestamp.
- The header displays version/build/time information.
- HTML metadata includes application version, build number, and build timestamp.
- Generated CSS and JavaScript references use per-file SHA-256 content hashes as query parameters. A changed asset gets a new URL; unchanged assets can remain cached.
- Standalone output embeds the CSS and JavaScript and must not depend on external project asset URLs.
- Generated web files are committed/published by the existing workflow. Do not bypass or duplicate that workflow without first inspecting it.

### 2.3 Architecture

- Components are separated under `src/`.
- Shared styles and color tokens are under `src/styles/`.
- Action registry and action groups are under `src/scripts/actions/`.
- `src/scripts/editor.js` is a DOM bridge.
- `src/scripts/ui-interactions.js` is retained as a build-compatible entry point.
- CodeMirror 6 is an independent editor engine and must remain separable from the simple editor.

Before continuing, re-check the live repository because this inventory can become stale as work proceeds.

---

## 3. Known incomplete controls and capabilities

The following controls have been identified as present in the interface but not yet fully implemented. Re-check each against current source before starting work.

### P1 — Core editor workflows

1. **Undo / Redo**
   - Add reliable history behavior for HTML, CSS, and JavaScript.
   - Support conventional keyboard shortcuts.
   - Avoid excessive memory use for large documents.
   - Preserve correct history when switching tabs or editor engines.
   - Define how import, clear, and reset operations affect history.

2. **Download**
   - Download a complete HTML document containing the current HTML, CSS, and JavaScript.
   - Preserve valid document structure and script/style behavior.
   - Consider separate source-file downloads as a later extension.
   - Use a clear, predictable filename.

3. **Run / Refresh**
   - Define Run as an explicit immediate preview execution/render action.
   - Define Refresh as a preview-frame reload/reset action.
   - Neither action may discard editor content.
   - Preserve automatic live preview unless the user approves a behavior change.

4. **Reset**
   - Clearly distinguish restoring the default sample from clearing all editor content.
   - Prevent accidental data loss with confirmation or a recoverable path.
   - Do not silently overwrite saved work.

### P2 — Secondary controls

5. **Copy**
   - Specify the copied target (active editor content, generated HTML, or rendered preview) before implementation.
   - Provide success/failure feedback.
   - Use the Clipboard API with a safe fallback where supported.

6. **Fullscreen**
   - Specify whether the target is Preview or the full application workspace.
   - Handle Escape, browser restrictions, and rejected fullscreen requests.

7. **Search**
   - Define search scope (active tab or all editor tabs).
   - Support next/previous result navigation and a clear no-results state.
   - Do not add or reposition UI without approval.

8. **Help**
   - Provide concise English documentation for editor engines, tabs, import, preview, shortcuts, and supported limitations.
   - Reuse the existing UI surface where possible.

9. **Header Settings**
   - Connect it to the existing Settings view or a clearly defined settings section.
   - Avoid creating a second navigation model.

10. **Share**
    - Define exactly what is shared and where it is hosted.
    - Explain privacy and publication consequences.
    - Never upload or publish the user's code without an explicit user action.

### P3 — Settings and project workflows

11. **Settings implementation**
    - Replace placeholder content with real settings only after defining the settings scope.
    - Potential settings: editor engine preference, autosave behavior, preview behavior, and editor preferences.
    - Persist settings safely and provide sensible defaults.
    - Do not change the current Settings layout without approval.

12. **Projects**
    - Define project creation, naming, opening, saving, deletion, and project switching.
    - Define whether project data is local-only or can be exported/imported.
    - Avoid implementing cloud sync or remote upload without explicit approval.

13. **File workflows**
    - Consider import/export of a project bundle after the basic Download feature is stable.
    - Define handling of linked local assets and external dependencies.
    - Never imply that arbitrary imported HTML can be losslessly split into three editor tabs.

14. **Action architecture completion**
    - Continue moving business logic into the appropriate action groups.
    - Keep UI/event adapters thin.
    - Do not register placeholder actions as if they were complete.
    - Test action registration, dispatch, missing handlers, and failure paths.

---

## 4. Robustness and quality requirements

1. **Import fidelity**
   - Test script types, attributes, ordering, placement, style media attributes, comments, templates, noscript, and whitespace.
   - Preserve constructs that cannot be safely extracted.
   - Clearly communicate unsupported cases.

2. **Preview isolation and security**
   - Review iframe sandbox permissions and message validation.
   - Keep user-authored code isolated from the application UI as far as the current product design permits.
   - Do not broaden iframe permissions without a security and compatibility review.

3. **Persistence resilience**
   - Test malformed LocalStorage values, quota errors, unavailable storage, and recovery.
   - Avoid overwriting valid saved content when stored data is corrupt.
   - Keep user content and UI preference storage logically separate.

4. **Accessibility**
   - Verify keyboard-only operation, focus management, accessible names, ARIA state, and screen-reader behavior.
   - Check keyboard resizing direction for both sidebars.
   - Ensure modal/confirmation flows can be operated without a pointer.

5. **Responsive behavior**
   - Test narrow mobile screens and desktop widths.
   - Check touch interactions and outside-tap behavior.
   - Preserve existing visual geometry unless a change is approved.

6. **Error handling**
   - Provide useful feedback for import, storage, clipboard, download, preview, and fullscreen failures.
   - Keep preview console forwarding distinct from a dedicated Console panel.

7. **Performance**
   - Test large HTML/CSS/JS documents and frequent edits.
   - Avoid rebuilding or re-rendering more than necessary.
   - Measure before optimizing; do not introduce complexity without evidence.

---

## 5. Recommended execution order

Proceed one coherent unit at a time:

1. Re-inspect current `main`, source files, dependencies, and CI workflows.
2. Verify editor-engine switching and content preservation in a real browser if a browser test environment is available.
3. Implement Undo / Redo and add automated tests.
4. Implement Download and test the generated HTML in a browser.
5. Implement Run / Refresh with clearly separated behavior.
6. Implement Reset with safe recovery semantics.
7. Complete Copy and Fullscreen.
8. Implement Search and Help.
9. Implement Settings after agreeing on the exact settings scope.
10. Continue action-layer migration and improve import, persistence, security, accessibility, and responsive tests.
11. Revisit Projects and Share only after local editor workflows are reliable.

This order is a recommendation, not authorization to change the UI. Keep each feature isolated so it can be reviewed and reverted independently.

---

## 6. Definition of done for every feature

A feature is complete only when all applicable checks pass:

- [ ] Existing layout and unrelated interactions are unchanged.
- [ ] Expected behavior and edge cases are written down.
- [ ] Implementation is in the correct modular source location.
- [ ] No console errors or unhandled promise rejections in the tested workflow.
- [ ] Automated tests cover normal and failure paths.
- [ ] `node scripts/build.mjs --once` succeeds.
- [ ] The standalone build contains no unintended external project CSS/JS dependencies.
- [ ] Relevant editor, import, persistence, and preview regressions are checked.
- [ ] Real-browser verification is recorded separately when available.
- [ ] GitHub Actions results are checked; queued runs are not reported as passed.
- [ ] The completed change is committed and its exact SHA is recorded.

Use these status labels in future updates:

- **Implemented** — code exists.
- **Automated-tested** — relevant automated checks pass.
- **Browser-verified** — exercised in a real browser.
- **Needs testing** — implementation exists but validation is incomplete.
- **Blocked** — cannot proceed without a dependency or decision.

---

## 7. Decisions to preserve for future sessions

- The application is an HTML/CSS/JavaScript editor, not a general-purpose IDE yet.
- Simple Editor and CodeMirror 6 are separate selectable engines.
- Editor engine choice and editor content should survive reloads.
- The preview canvas default background uses the centralized preview color token.
- All project UI colors belong in `src/styles/tokens/colors.css`.
- Browser cache invalidation is handled by content-hashed asset URLs, not by manually incrementing a query parameter in source files.
- The offline standalone file must remain self-contained.
- UI changes require explicit user approval; internal refactoring does not authorize redesign.

---

## 8. First task for the next work session

Start by checking the current `main` branch and CI state, then inspect the Undo/Redo controls and the active editor-engine interfaces. Design one shared history contract that works with both Simple Editor and CodeMirror 6 without changing the UI. Implement and test that unit before moving to Download.
