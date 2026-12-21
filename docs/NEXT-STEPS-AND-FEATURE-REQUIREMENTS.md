# Alfa-Code — Detailed Execution Plan and Feature Requirements

**Repository:** alfamaniya/Alfacodenow  
**Primary branch:** main  
**Review baseline:** ebd85cdddaeb46904f5924e6bb106070244573cb  
**Baseline note:** The reviewed branch head is an automated generated-assets commit. Its parent is c4de591f7f6a7ba89e06b72893a7ed3549bb4fe4.  
**Review date:** 2026-12-20  
**Document role:** Engineering handoff and step-by-step implementation plan.

This document extends the current capability inventory. It is a work plan, not evidence that any listed future feature has been implemented or browser-verified.

---

## 1. Non-negotiable project rules

1. **English application UI:** All user-facing text inside Alfa-Code must remain in English. This includes labels, buttons, dialogs, tooltips, notifications, errors, help text, and empty states. This English document and its Persian companion are developer documentation, not application UI.
2. **Preserve the existing UI:** Do not change the visual layout, dimensions, positions, spacing, colors, or order of controls without explicit user approval. Do not add, remove, or relocate visible controls as an implementation shortcut.
3. **Preserve existing behavior:** A new action must not silently disable live preview, change editor defaults, discard content, or alter unrelated interactions.
4. **Modular source is authoritative:** Make implementation changes under src/. Generated files are build outputs and must not become the primary edit location.
5. **Two build targets must work:** Keep both the modular web application and dist/Alfa-Code-standalone.html working. The standalone build must remain self-contained and usable offline.
6. **Protect user work:** Do not silently overwrite or delete editor content. Any destructive operation needs clear semantics and a recovery/confirmation strategy.
7. **Inspect before changing:** Re-check current main, actual source, dependencies, tests, and CI workflows before every implementation unit. Treat this document as a plan, not a substitute for source inspection.
8. **Work in isolated units:** Implement one coherent feature or fix at a time. Test it before starting a dependent feature.
9. **Report verification honestly:** Source presence, automated test success, manual browser verification, and deployment are separate statuses.
10. **Commit authorized work to main:** After a unit passes its applicable checks, commit it to main and record the exact commit SHA. Do not force-push or overwrite concurrent changes.

### 1.1 Icon system (Lucide)

- **Lucide is the project's standard icon family.** Use Lucide icons for all visible buttons and icon-bearing controls, selecting the icon that most clearly communicates each control's purpose.
- Prefer the official Lucide icon name and visual meaning; do not mix in icons from unrelated icon libraries, emoji, or arbitrary decorative glyphs.
- Keep icon rendering consistent with the existing SVG treatment (stroke-based artwork, sizing, alignment, and current color inheritance). Reuse an existing matching icon before introducing a duplicate.
- If a suitable icon is not already available, add the corresponding Lucide SVG artwork to the shared icon-symbol set and reference it consistently. Do not substitute an unrelated icon merely because it already exists.
- Icon additions or replacements must preserve the approved control layout, dimensions, spacing, positions, and order. Do not add text labels or change button geometry as part of an icon-only update.
- Icon-only controls must retain meaningful accessible names through `aria-label` and/or `title`.
- When adding a new button, its appropriate Lucide icon is part of the acceptance criteria and must be included in the implementation and tests where practical.

## 2. Current baseline and known implementation facts

Re-check these facts against the live branch before using them as assumptions.

### 2.1 Capability inventory

The companion document docs/PROJECT-CAPABILITIES-AND-ROADMAP.md records 42 source-level capabilities across editing, live preview, import, persistence, navigation, resizing, and builds. Source-level presence does not mean every edge case has passed browser testing.

Important distinctions:
- HTML, CSS, and JavaScript are edited in separate tabs.
- Simple Editor and CodeMirror 6 are separate selectable engines.
- Editor content and active-tab state are persisted.
- Preview runs in an iframe and forwards relevant console/runtime messages.
- HTML file, paste, and drag/drop import exist, with limited CSS/JavaScript extraction.
- Sidebar and Editor/Preview resizing, pinning, and persistence exist.
- Settings navigation exists, but the Settings view is still placeholder content.
- The standalone offline build and generated web build are both required outputs.

### 2.2 Known incomplete controls

The capability review identified these visible controls without completed action handlers in the reviewed source:

- Undo and Redo
- Download
- Reset
- Search
- Help
- Header Settings button
- Preview Run and Refresh
- Preview Copy
- Preview Share
- Preview Fullscreen

The lower-left Settings navigation item and Back to Editor control are already separate working navigation controls. Do not confuse them with the inactive header Settings button.

The Projects, Analytics, Reports, Messages, and Notifications entries are still presentation/navigation placeholders unless a newer source review proves otherwise.

### 2.3 Known interaction issue to verify

The capability review identified a possible keyboard-resize direction mismatch for the right sidebar: pointer movement accounts for the opposite horizontal direction, while keyboard ArrowLeft/ArrowRight may use the same direction for both sidebars. Reproduce this on the live source before changing it. Check Home/End bounds and both sidebars.

### 2.4 Action architecture

The reviewed action structure is:

- src/scripts/actions/index.js
- src/scripts/actions/ui-actions.js
- src/scripts/actions/editor-actions.js
- src/scripts/actions/file-actions.js
- src/scripts/actions/project-actions.js
- src/scripts/actions/settings-actions.js
- src/scripts/editor.js as a narrow DOM bridge
- src/scripts/ui-interactions.js as a build-compatible entry point

The reviewed registry exposed 13 actions: 8 UI, 4 editor, and 1 file. Project and settings groups existed but were empty. A registered action is not automatically considered fully migrated: its business operation must live in the appropriate action module, not remain in a legacy controller.

### 2.5 Build and release facts

- Run node scripts/build.mjs for initial build plus watch mode.
- Run node scripts/build.mjs --once for a single build.
- The version base is maintained in package.json.
- CI supplies a build number and UTC timestamp.
- Generated CSS and JavaScript URLs use per-file content hashes.
- The standalone output embeds CSS and JavaScript and must not depend on external project asset URLs.
- Check package.json and workflow definitions before assuming additional test commands or release behavior.

---

## 3. Required workflow for every implementation unit

Use this sequence for each bug fix or feature. Do not skip directly to coding.

### Step 1 — Reconfirm the baseline
1. Fetch the latest main branch head and record its SHA.
2. Check whether another user or workflow has updated main since the previous task.
3. Read the relevant source files and their imports/callers.
4. Read the existing tests and CI workflow that cover the affected area.
5. Identify generated files and confirm which source file owns the behavior.

**Output:** a short internal change map: files to inspect, files likely to change, tests to run, and behavior that must remain unchanged.

### Step 2 — Write the behavior contract
1. Describe the user action and expected result.
2. Define behavior for empty content, large content, repeated actions, tab switches, and failure cases.
3. State what must not happen, especially content loss and unintended UI changes.
4. Define acceptance tests before implementation.
5. Resolve any product ambiguity using the least destructive interpretation. Ask the user only when a decision materially changes product behavior or data handling.

**Output:** a small specification that can be tested.

### Step 3 — Trace the current implementation
1. Trace the visible control to its event listener.
2. Trace the event into the action registry or current controller.
3. Trace the action to the editor, preview, storage, or browser API it affects.
4. Check whether the same behavior is implemented separately for Simple Editor and CodeMirror.
5. Identify duplicated logic and side effects before moving code.

**Output:** a verified call path and a decision about the correct module boundary.

### Step 4 — Implement the smallest complete change
1. Put business logic in the appropriate action module.
2. Keep DOM adapters and event listeners thin.
3. Reuse shared helpers where behavior is genuinely shared.
4. Avoid speculative abstractions and unrelated refactoring.
5. Preserve current selectors and visible UI geometry.
6. Handle rejected promises, unavailable browser APIs, malformed data, and cleanup paths.

**Output:** implementation in modular source only, unless a documented build/configuration change is required.

### Step 5 — Test the change
1. Run focused unit/action tests.
2. Add regression tests for previously working behavior affected by the change.
3. Run action-registry tests where relevant.
4. Run the one-shot build.
5. Verify the standalone output is generated and self-contained.
6. Inspect logs for syntax errors, warnings introduced by the change, and unhandled promise rejections.
7. Perform manual browser testing for user-facing behavior when an available browser environment permits it.

**Output:** test results separated into automated and browser verification.

### Step 6 — Review and commit
1. Review the diff for unintended layout, color, generated-file, or unrelated code changes.
2. Confirm no secrets, user code, or temporary artifacts were added.
3. Confirm both build targets still work.
4. Commit the completed unit to main.
5. Record the exact SHA and changed paths.
6. Check the CI run for that commit. A queued or in-progress run is not a pass.
7. Check deployment separately when the change affects the published site.

**Output:** commit link, test status, browser-test status, and deployment status.

---

## 4. Detailed implementation stages

The stages are ordered by dependency and risk. Keep them separate so each can be reviewed and reverted independently.

### Stage 0 — Baseline audit and test map

**Goal:** ensure work starts from the actual current main branch, not from stale documentation.

Steps:
1. Fetch the latest main SHA and inspect the commit history since the documented baseline.
2. Compare the current capability inventory with the actual DOM and source handlers.
3. Inspect package.json, package-lock.json, build scripts, test scripts, and GitHub Actions workflows.
4. Identify the supported browser APIs and current iframe sandbox configuration.
5. Create a checklist mapping each visible control to one of: implemented, placeholder, missing handler, or needs verification.
6. Record which automated tests exist and which missing tests need to be added as features are implemented.
7. Do not change UI or application behavior during this audit unless a separate verified defect is discovered and isolated.

**Acceptance criteria:**
- Current main SHA is recorded.
- The control/action inventory reflects actual source.
- Build and test commands are verified from repository files.
- No unsupported claim of browser verification is made.

### Stage 1 — Correct keyboard resizing for the right sidebar

**Goal:** make keyboard resizing match the physical direction of pointer resizing.

Steps:
1. Reproduce the issue independently for the left and right sidebars.
2. Inspect the separator role, orientation, current width, min/max limits, and keyboard handlers in the UI action module.
3. Define the expected mapping: a key that visually moves the right separator left or right must change the right sidebar width in the corresponding physical direction.
4. Keep the left sidebar behavior unchanged if it is already correct.
5. Verify Home and End move to the correct minimum and maximum bounds.
6. Verify keyboard resizing does not interfere with focus, pinning, hover reveal, or the Editor/Preview split.
7. Add focused tests for both sidebars and boundary conditions.
8. Make no visual redesign and do not alter pointer-resize behavior unless a separate defect is proven.

**Acceptance criteria:**
- Arrow keys move both separators in the expected physical direction.
- Home/End enforce the documented bounds.
- Pointer resizing, sidebar pinning, and persisted dimensions still work.
- Automated checks pass; browser verification is recorded separately.

### Stage 2 — Shared Undo / Redo for both editor engines

**Goal:** provide consistent history for HTML, CSS, and JavaScript in Simple Editor and CodeMirror 6.

Steps:
1. Inspect the actual Undo/Redo controls, editor initialization, tab switching, and editor-engine switching.
2. Identify the API and history support available in both engines. Do not assume the two engines expose identical APIs.
3. Define one engine-independent contract. It should cover at least: undo, redo, canUndo, canRedo, history reset/transaction boundaries, and state notification.
4. Keep history separate by document tab. Undo in CSS must never undo HTML or JavaScript.
5. Preserve the correct history when switching editor engines. Switching engines must not duplicate content changes or reset history unexpectedly.
6. Choose a bounded history strategy for Simple Editor. Set and document limits for entry count and/or retained text size.
7. Use CodeMirror's supported history mechanism where suitable rather than building a second competing history stack on top of it.
8. Normalize keyboard shortcuts. Avoid intercepting shortcuts while focus is in unrelated inputs, textareas, or dialogs.
9. Define how paste/import, clear, reset, and programmatic content replacement enter history. A single import should normally be one recoverable operation, not hundreds of individual keystrokes.
10. Update Undo/Redo enabled state without changing the existing control positions or layout.
11. Add tests for normal typing, repeated undo/redo, branch invalidation after a new edit, tab switching, engine switching, import, clear, large documents, and empty history.
12. Verify persisted document content remains correct after undo/redo and reload.

**Acceptance criteria:**
- Both engines follow the same observable history rules.
- Each tab has independent history.
- Undo/Redo do not lose text during engine changes.
- Keyboard shortcuts work without breaking browser/editor defaults outside the editor.
- Memory usage is bounded for Simple Editor.
- No visible redesign occurs.

### Stage 3 — Download a complete HTML document

**Goal:** make the Download control produce a usable file from the three current editor tabs.

Steps:
1. Inspect the current tab content model and decide how the document title and filename should be derived.
2. Define the initial scope as one complete HTML file containing the current HTML, CSS, and JavaScript. Treat separate HTML/CSS/JS downloads and project bundles as later work unless the current product already specifies otherwise.
3. Generate a valid document structure with doctype, html, head, charset metadata, and body.
4. Place editor HTML in the body and current CSS in a style element.
5. Place user JavaScript in a script element at a deliberate location that preserves the current preview's execution timing as closely as possible.
6. Do not execute user code in the application page while generating the download.
7. Use Blob and a temporary object URL where supported; trigger the download from the user action and revoke the URL after it is no longer needed.
8. Define a safe default filename and sanitize any user-derived filename.
9. Handle empty tabs, non-ASCII text, large content, browser download restrictions, and API failures.
10. Add tests for generated document structure and content. Open representative downloads in a real browser when possible.
11. Do not claim that arbitrary imported HTML is exported losslessly if the import model has already split or normalized it.

**Acceptance criteria:**
- The downloaded file contains the latest contents from all three tabs.
- It opens as a valid local HTML document in a browser.
- CSS and JavaScript are included in the correct document locations.
- Download failure is reported without clearing or modifying editor content.

### Stage 4 — Define and implement Run / Refresh

**Goal:** give Run and Refresh distinct, predictable effects without changing automatic live preview.

Steps:
1. Trace the existing live-preview scheduler, iframe creation, message listeners, and render function.
2. Define Run as an immediate render of the latest editor buffers, bypassing any pending debounce delay.
3. Define Refresh as a preview-frame/runtime reset or reload. It must not clear, rewrite, or revert editor buffers.
4. Confirm whether refreshing the frame requires reattaching message listeners or preview initialization; prevent duplicate listeners.
5. Ensure a Run after a pending edit does not render stale content.
6. Keep automatic live preview enabled unless the user separately approves a product change.
7. Handle iframe load errors and user-code runtime errors without breaking the parent editor.
8. Add tests for pending debounce, repeated Run, repeated Refresh, current buffer synchronization, and content preservation.
9. Test preview console forwarding after frame reload to ensure messages are still delivered once.

**Acceptance criteria:**
- Run renders the latest buffers immediately.
- Refresh resets/reloads the preview runtime only.
- Neither action changes editor text or persisted data.
- Automatic preview and console forwarding still work.

### Stage 5 — Define safe Reset behavior

**Goal:** make Reset predictable and prevent accidental data loss.

Steps:
1. Inspect the existing Reset control and current default sample source.
2. Distinguish two different operations: restore the original sample, and clear all editor tabs. Do not treat these as synonyms.
3. Map the existing Reset control to one clearly defined operation based on the current product intent. Do not add a new visible control without approval.
4. If the operation replaces or deletes user content, require a clear confirmation or provide a recoverable undo path.
5. Save a snapshot of the three buffers before a destructive operation when technically appropriate.
6. Treat a full reset as one logical history transaction so Undo can recover the previous state where possible.
7. Update preview and persistence only after the operation is accepted.
8. Test cancel, confirm, undo/recovery, reload, empty documents, and repeated reset.
9. Ensure reset does not alter settings, editor engine choice, or sidebar layout unless the feature contract explicitly includes them.

**Acceptance criteria:**
- The operation's meaning is unambiguous.
- Cancel leaves all editor content unchanged.
- Confirmed reset affects only the intended data.
- Recovery behavior is tested and documented.

### Stage 6 — Complete Copy and Fullscreen

#### 6A. Copy

Steps:
1. Inspect the Preview Copy control and determine the most consistent target with its existing context.
2. Prefer copying the generated HTML document if the control belongs to the Preview toolbar; document the decision before implementation.
3. Use the Clipboard API in a user-initiated handler.
4. Handle permission denial, unsupported APIs, and rejected promises.
5. Provide English success/failure feedback through the existing notification mechanism.
6. Do not copy only a partial or stale preview when the editor buffers have changed.

Acceptance criteria:
- The copied output corresponds to the latest editor content.
- Failure is visible and does not affect the buffers.
- Clipboard access occurs only after the user action.

#### 6B. Fullscreen

Steps:
1. Inspect the current Preview toolbar and choose the existing Preview surface as the initial fullscreen target unless the current implementation or product definition says otherwise.
2. Use the browser Fullscreen API only from a user gesture.
3. Handle rejected requests and browsers without support.
4. Support Escape and fullscreenchange events.
5. Keep the editor content, preview state, and surrounding layout recoverable after exit.
6. Do not create a new fullscreen UI or change the toolbar layout.

Acceptance criteria:
- Preview enters and exits fullscreen correctly on supported browsers.
- Escape exits fullscreen.
- Unsupported or rejected fullscreen requests produce useful feedback.

### Stage 7 — Search, Help, and Settings

#### 7A. Search

Steps:
1. Inspect the existing Search control and any current search surface or editor API.
2. Decide and document the initial search scope. Recommended first scope: active editor tab, with a future extension to all tabs only if needed.
3. Define case sensitivity, next/previous navigation, no-results behavior, and whether search is literal or supports regular expressions.
4. Reuse an existing surface. Do not add or reposition visible UI without approval.
5. Avoid matching stale content when the editor engine changes.
6. Add tests for empty query, no match, repeated matches, special characters, case handling, and tab switches.

Acceptance criteria:
- Results correspond to the current editor contents.
- Next/previous navigation is predictable.
- Search does not modify document text.
- Existing layout remains unchanged.

#### 7B. Help

Steps:
1. Inventory the actual implemented controls and keyboard shortcuts.
2. Write concise English help for tabs, both editor engines, import behavior and limits, live preview, download, history, and recovery.
3. Clearly label features that are unavailable or limited.
4. Reuse the current Help surface if one exists.
5. Keep documentation aligned with the actual behavior and update it whenever a documented shortcut or workflow changes.

Acceptance criteria:
- No undocumented capability is presented as available.
- Help matches the actual product and remains in English.
- No UI redesign is needed.

#### 7C. Header Settings

Steps:
1. Trace the inactive header Settings button and the already working lower-left Settings navigation.
2. Reuse the existing navigation/action path instead of creating a second navigation model.
3. Define the initial settings scope before implementing options. Candidate settings include preferred editor engine, autosave behavior, and preview preferences; do not assume all are approved.
4. Keep settings separate from editor document content.
5. Validate stored settings and fall back safely when values are missing or malformed.
6. Do not change the Settings view layout without approval.

Acceptance criteria:
- Header Settings opens the existing Settings view.
- Back to Editor continues to work.
- Implemented preferences persist and have safe defaults.
- No duplicate navigation or layout change is introduced.

### Stage 8 — Reliability, security, accessibility, and performance

Treat each subsection as a separate unit with its own tests.

#### 8A. Import fidelity
1. Inspect the current parser and extraction rules.
2. Build fixtures for script types and attributes, script order and placement, style media attributes, comments, template, noscript, whitespace, and malformed input.
3. Preserve constructs that cannot be safely extracted instead of silently dropping them.
4. Document limits of the three-tab representation.
5. Test file, paste, and drag/drop paths with equivalent input.

#### 8B. Persistence resilience
1. Test absent, malformed, outdated, and partially written LocalStorage values.
2. Test storage quota and browser privacy restrictions.
3. Keep document data separate from UI preferences.
4. Avoid overwriting valid content when parsing stored data fails.
5. Define safe recovery behavior and test it.

#### 8C. Preview isolation
1. Inspect iframe sandbox flags and every permission currently granted.
2. Validate message origin/source and message shape where applicable.
3. Review navigation, downloads, popups, and same-origin permissions individually.
4. Do not broaden sandbox permissions merely to make user code work.
5. Test that preview errors do not crash or corrupt the parent editor.

#### 8D. Accessibility and responsive behavior
1. Test keyboard-only operation across tabs, sidebars, splitters, dialogs, and preview actions.
2. Verify accessible names, roles, expanded/pressed state, focus order, and focus restoration.
3. Test narrow mobile screens, touch interactions, outside-tap behavior, and orientation changes.
4. Fix only demonstrated functional/accessibility defects while preserving the approved visual geometry.
5. Record browser/device coverage and known limitations.

#### 8E. Error handling and performance
1. Standardize useful English feedback for import, storage, clipboard, download, preview, and fullscreen failures.
2. Keep iframe console forwarding distinct from a dedicated Console panel.
3. Test large documents and repeated edits.
4. Measure slow paths before optimizing.
5. Avoid unbounded history, repeated iframe initialization, duplicate event listeners, and unnecessary storage writes.

**Acceptance criteria for Stage 8:**
- Regression tests cover the reproduced issue or edge case.
- User content is preserved through recoverable failures.
- Security permissions are not broadened without explicit review.
- Keyboard and mobile workflows are verified where test environments permit.
- Performance changes are supported by measurements.

### Stage 9 — Projects and Share (deferred product decisions)

These features can expose, upload, or delete user code. Do not implement them until their data and privacy contracts are clear.

#### 9A. Projects
1. Define project data shape and versioning.
2. Define create, rename, open, save, duplicate, delete, and switch behavior.
3. Decide whether projects are local-only initially.
4. Define import/export format and handling of linked assets.
5. Plan migration for existing three-tab LocalStorage data.
6. Require confirmation and recovery for deletion or replacement.
7. Test project isolation so switching projects never mixes buffers or history.

#### 9B. Share
1. Define whether Share creates a local export, a shareable URL, or a hosted public/private project.
2. Identify the hosting service, authentication, retention, access control, and deletion model before implementation.
3. Show exactly what content will leave the device.
4. Require an explicit final user action before any upload or publication.
5. Provide a clear result, failure state, and revoke/delete path where supported.
6. Never silently publish user code.

**Acceptance criteria:**
- Data location and privacy implications are explicit.
- No network upload occurs without user confirmation.
- Project data remains isolated and recoverable.

### Stage 10 — Integrated release verification

1. Run all relevant automated tests.
2. Run node scripts/build.mjs --once.
3. Inspect the modular output and confirm hashed asset references are correct.
4. Inspect dist/Alfa-Code-standalone.html for embedded CSS/JavaScript and absence of unintended external project dependencies.
5. Test a representative workflow from editing through preview, undo/redo, download, refresh, and reload.
6. Check narrow and wide layouts without changing approved geometry.
7. Review console output and browser storage behavior.
8. Push/commit only the verified unit; inspect the CI result for the exact commit.
9. Verify deployment separately when applicable.
10. Update both this document and the capability inventory when implementation status materially changes.

---

## 5. Priority and dependency order

Follow this order unless source inspection reveals a blocker:

1. Stage 0 — Baseline audit.
2. Stage 1 — Right-sidebar keyboard resize correction.
3. Stage 2 — Shared Undo/Redo.
4. Stage 3 — Download.
5. Stage 4 — Run/Refresh.
6. Stage 5 — Reset.
7. Stage 6 — Copy and Fullscreen.
8. Stage 7 — Search, Help, and Header Settings.
9. Stage 8 — Import, persistence, preview security, accessibility, and performance.
10. Stage 9 — Projects and Share, after product/privacy decisions.
11. Stage 10 — Integrated release verification.

A stage may be split into smaller commits. Do not combine unrelated features merely to reduce commit count.

---

## 6. Definition of done

A work item is complete only when all applicable statements are true:

- [ ] Current main and relevant source files were inspected.
- [ ] Expected behavior and failure cases were defined before implementation.
- [ ] The feature is implemented in the correct modular source location.
- [ ] Existing visual layout and unrelated interactions are unchanged.
- [ ] User content is not silently discarded.
- [ ] Focused automated tests pass.
- [ ] Relevant regression tests pass.
- [ ] node scripts/build.mjs --once succeeds.
- [ ] The standalone HTML is generated and self-contained.
- [ ] Browser verification is recorded when it was actually performed.
- [ ] CI result for the exact commit is checked; queued is not passed.
- [ ] Deployment status is reported separately when relevant.
- [ ] Exact commit SHA and changed files are recorded.
- [ ] Capability and roadmap documents are updated when status changes.

### Status vocabulary

- **Source-present:** implementation exists in source.
- **Implemented:** the requested code change is complete.
- **Automated-tested:** relevant automated tests pass.
- **Browser-verified:** exercised in a real browser and result recorded.
- **Needs testing:** implementation exists but one or more validations remain.
- **Blocked:** a dependency, product decision, or environment prevents completion.
- **Deployed:** the relevant published build has been verified after deployment.

Never use one status as a substitute for another.

---

## 7. Decisions that must remain stable

- Alfa-Code remains an HTML/CSS/JavaScript editor; do not expand its product scope implicitly.
- The application UI remains English.
- Simple Editor and CodeMirror 6 remain separate selectable engines.
- HTML, CSS, and JavaScript content remain independent documents/tabs.
- Live preview remains enabled unless the user approves a change.
- The offline standalone file remains self-contained.
- Centralized color tokens remain in src/styles/tokens/colors.css.
- Content-based asset hashes remain responsible for browser cache invalidation.
- User code is not uploaded or published without explicit user action.
- UI layout changes require explicit approval.

## 8. First task for the next work session

Start with Stage 0. Fetch the latest main SHA, verify the live control inventory, and inspect the right-sidebar keyboard resizing path. Reproduce the direction issue before editing. If confirmed, fix and test that isolated issue first. Then inspect both editor engines and design the shared Undo/Redo contract before implementing history. Do not change the UI layout.
