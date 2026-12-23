# AlfaCode — Granular Visual & Interaction Test Catalogue

**Catalogue version:** 1.0  
**Origin:** WO-012 (historical; Copilot Visual QA skills were retired by user direction).  
**Current QA guide:** [Testing & QA](../sections/09-TESTING-AND-QA.fa.md)  
**Execution report:** [ALFACODE-VISUAL-TEST-REPORT.md](./ALFACODE-VISUAL-TEST-REPORT.md)

This catalogue defines small, independently executable scenarios. A test ID is permanent: never reuse an ID for a different assertion. A scenario applies only to the target(s) listed. A result is valid only when its exact steps and expected result are observed and recorded in the execution report.

## 1. Rules, codes, and status

### 1.1 Test ID format

`<DOMAIN>-<three-digit-sequence>`

| Prefix | Domain |
|---|---|
| `SHELL` | Main application shell |
| `HDR` | Header |
| `FTR` | Footer |
| `NAV` | Side navigation and resizers |
| `SET` | Settings view |
| `TOOL` | Editor toolbar controls |
| `TAB` | HTML/CSS/JS tabs |
| `EDT` | Editor input, focus, and buffer synchronization |
| `HIS` | Undo, Redo, Clear, and Reset history |
| `FILE` | Import, export, and email/file actions |
| `SRH` | Search panel |
| `FMT` | Format Document |
| `DIAG` | Syntax diagnostics |
| `LINT` | Style/quality lint |
| `CMP` | Completion and snippets |
| `EMT` | Emmet |
| `PRV` | Live Preview |
| `PST` | Persistence and reload |
| `RSP` | Responsive layout |
| `A11Y` | Keyboard, focus, and accessible names |
| `PAR` | Web/Standalone parity |
| `OFF` | Offline Standalone behavior |
| `ERR` | Error handling and recovery |

### 1.2 Priority

- **P0:** Data loss, app unusable, major overlap/blocking, security/privacy, or offline requirement failure.
- **P1:** Core editor, file, history, Preview, navigation, or major responsive behavior failure.
- **P2:** Individual control, secondary feature, or non-blocking visual defect.
- **P3:** Minor polish or low-impact inconsistency.

### 1.3 Target values

- **WEB:** modular app served from `index.html`.
- **STANDALONE:** `dist/Alfa-Code-standalone.html`.
- **BOTH:** execute independently on WEB and STANDALONE; one result cannot be reused for the other.

### 1.4 Result statuses

`PASS`, `FAIL`, `BLOCKED`, `NOT RUN`, `NEEDS HUMAN REVIEW`. Definitions and reporting requirements are in the current Testing & QA guide and the append-only execution report.

### 1.5 Standard synthetic data

Use only disposable test data unless a scenario defines otherwise:

- HTML: `<main><h1>QA Heading</h1><p id="qa-message">Hello QA</p></main>`
- CSS: `.qa-card { color: red; padding: 8px; }`
- JavaScript: `const qaMessage = "Hello QA"; document.title = qaMessage;`
- Invalid HTML: `<div><span></div>`
- Invalid CSS: `.qa-card { color: red; broken: ; }`
- Invalid JavaScript: `function qaCheck( {`
- Import filename: `alfacode-qa-sample.html` (synthetic, under 10 MB).
- Invalid import filename: `alfacode-qa-sample.txt`.

Unless a test explicitly requires an existing project state, start with a disposable browser profile or isolated test session. Record cleanup and never clear a user's actual work.

## 2. Global shell and frame

### SHELL — Main application frame

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| SHELL-001 | P0 | BOTH | Main app entry renders without a blank page. |
| SHELL-002 | P1 | BOTH | Header remains visible at the top of the editor view. |
| SHELL-003 | P1 | BOTH | Footer remains visible at the bottom of the editor view. |
| SHELL-004 | P1 | BOTH | Main work area fits between header and footer without covering either. |
| SHELL-005 | P2 | BOTH | No unexpected horizontal scrollbar appears on the page at 1440×900. |
| SHELL-006 | P1 | BOTH | Reloading the app does not leave a blank or partially mounted editor. |

**SHELL-001 steps:** Open the target URL/file in a clean browser context → wait for app initialization. **Expected:** app UI appears; no blank document or fatal startup overlay. **Evidence:** full-page screenshot and console errors. **Cleanup:** close test context.

**SHELL-002 steps:** Open editor view → inspect top edge while page is at scroll origin. **Expected:** header is visible and not covered by editor content. **Evidence:** viewport screenshot and header bounding box. **Cleanup:** none.

**SHELL-003 steps:** Open editor view → inspect bottom edge. **Expected:** footer is visible and not covered by editor content. **Evidence:** viewport screenshot and footer bounding box. **Cleanup:** none.

**SHELL-004 steps:** Record header/footer bounds → inspect editor view bounds. **Expected:** main area occupies the space between header and footer; no unintended overlap. **Evidence:** three bounding boxes and screenshot. **Cleanup:** none.

**SHELL-005 steps:** Set viewport to 1440×900 → inspect document scroll width and viewport width. **Expected:** document does not overflow horizontally unless a documented inner editor container owns the scroll. **Evidence:** dimensions and screenshot. **Cleanup:** restore default viewport.

**SHELL-006 steps:** Load target → wait for ready state → reload once. **Expected:** editor mounts again and remains interactive. **Evidence:** before/after screenshots and console. **Cleanup:** close context.

## 3. Header

### HDR — Header controls and responsive behavior

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| HDR-001 | P2 | BOTH | Alfa-Code brand is visible and legible. |
| HDR-002 | P2 | BOTH | Build/version information is visible and not clipped. |
| HDR-003 | P1 | BOTH | Header action controls remain reachable at 1440×900. |
| HDR-004 | P1 | BOTH | Header action strip scrolls independently when its contents exceed available width. |
| HDR-005 | P2 | BOTH | Settings header control opens the Settings view. |
| HDR-006 | P2 | BOTH | Header controls retain accessible names and visible focus. |

**HDR-001 steps:** Open editor view → inspect brand. **Expected:** “Alfa-Code” is visible, not clipped, and has readable contrast. **Evidence:** header screenshot. **Cleanup:** none.

**HDR-002 steps:** Inspect build-info element → read its displayed text. **Expected:** a non-empty version/build string is shown and does not overlap adjacent controls. **Evidence:** screenshot and text value. **Cleanup:** none.

**HDR-003 steps:** Set viewport 1440×900 → inspect each header control without opening it. **Expected:** each control is visible or reachable within the header action strip; no control is covered. **Evidence:** screenshot and control bounds. **Cleanup:** none.

**HDR-004 steps:** Set viewport 390×844 → focus the header action strip → scroll it horizontally. **Expected:** overflow is contained by the action strip; the page itself does not gain unintended horizontal overflow. **Evidence:** before/after screenshots and scroll dimensions. **Cleanup:** return strip to start.

**HDR-005 steps:** Click the header Settings control. **Expected:** editor view hides and Settings view becomes visible. **Evidence:** screenshot and active view state. **Cleanup:** return to editor.

**HDR-006 steps:** Tab through header controls → focus each control in turn. **Expected:** each actionable control has a meaningful accessible name and visible focus indicator. **Evidence:** focus screenshots and accessible-name inspection. **Cleanup:** move focus away.

## 4. Footer

### FTR — Footer visibility and content

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| FTR-001 | P2 | BOTH | Footer brand is visible. |
| FTR-002 | P2 | BOTH | Footer build information does not collide with brand or links. |
| FTR-003 | P2 | BOTH | Footer links remain inside footer bounds on desktop. |
| FTR-004 | P2 | BOTH | Footer links are hidden at narrow mobile width without causing overflow. |

**FTR-001 steps:** Open editor view → inspect footer. **Expected:** footer brand is visible and legible. **Evidence:** screenshot. **Cleanup:** none.

**FTR-002 steps:** Read footer brand, build info, and link bounds at 1440×900. **Expected:** no text collision or clipping. **Evidence:** screenshot and bounds. **Cleanup:** none.

**FTR-003 steps:** Set 1440×900 → inspect each footer link. **Expected:** links are visible and contained by the footer. **Evidence:** screenshot. **Cleanup:** none.

**FTR-004 steps:** Set 390×844 → inspect footer. **Expected:** footer links are hidden per narrow layout rule; footer brand/build information do not create horizontal page overflow. **Evidence:** screenshot and scroll dimensions. **Cleanup:** restore viewport.

## 5. Navigation, panels, and resizers

### NAV — Sidebars and navigation

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| NAV-001 | P1 | BOTH | Left sidebar starts in its expected collapsed/rail state. |
| NAV-002 | P1 | BOTH | Left sidebar expands when its toggle is activated. |
| NAV-003 | P1 | BOTH | Left sidebar collapses when its toggle is activated again. |
| NAV-004 | P1 | BOTH | Right sidebar expands when its toggle is activated. |
| NAV-005 | P1 | BOTH | Right sidebar collapses when its toggle is activated again. |
| NAV-006 | P1 | BOTH | Left sidebar resizer changes only left sidebar width. |
| NAV-007 | P1 | BOTH | Right sidebar resizer changes only right sidebar width. |
| NAV-008 | P2 | BOTH | Double-clicking a sidebar resizer restores its default width. |
| NAV-009 | P2 | BOTH | Keyboard interaction on each resizer exposes a visible focus state. |
| NAV-010 | P1 | BOTH | Opening the right sidebar on mobile does not make the entire page horizontally overflow. |
| NAV-011 | P2 | BOTH | Settings navigation entry opens Settings view. |
| NAV-012 | P2 | BOTH | Back-to-editor control returns from Settings to editor view. |

**NAV-001 steps:** Load editor view in a fresh context → inspect left sidebar and toggle attributes. **Expected:** initial rail/collapsed state and accessible expanded state agree. **Evidence:** screenshot and `aria-expanded`. **Cleanup:** none.

**NAV-002 steps:** Click `leftToggle` once. **Expected:** left sidebar expands; title and navigation labels become visible; `aria-expanded=true`. **Evidence:** before/after screenshots and bounds. **Cleanup:** collapse sidebar.

**NAV-003 steps:** Ensure left sidebar is expanded → click `leftToggle`. **Expected:** sidebar returns to rail; labels are hidden; `aria-expanded=false`. **Evidence:** before/after screenshots. **Cleanup:** leave default state.

**NAV-004 steps:** Click `rightToggle` once. **Expected:** right sidebar expands and its navigation becomes visible; `aria-expanded=true`. **Evidence:** before/after screenshots. **Cleanup:** collapse sidebar.

**NAV-005 steps:** Ensure right sidebar is expanded → click `rightToggle`. **Expected:** sidebar returns to rail; `aria-expanded=false`. **Evidence:** before/after screenshots. **Cleanup:** leave default state.

**NAV-006 steps:** Record left sidebar width → drag left resizer by 40 CSS px → measure both sidebars. **Expected:** left width changes in drag direction; right sidebar width remains unchanged. **Evidence:** before/after bounds. **Cleanup:** double-click resizer to restore.

**NAV-007 steps:** Record right sidebar width → drag right resizer by 40 CSS px → measure both sidebars. **Expected:** right width changes; left sidebar width remains unchanged. **Evidence:** before/after bounds. **Cleanup:** double-click resizer to restore.

**NAV-008 steps:** Change one sidebar width → double-click its resizer. **Expected:** width returns to default baseline. **Evidence:** before/after measurements. **Cleanup:** none.

**NAV-009 steps:** Focus left resizer by keyboard → focus right resizer by keyboard. **Expected:** each focused separator shows a visible focus indicator. **Evidence:** one screenshot per focused resizer. **Cleanup:** move focus away.

**NAV-010 steps:** Set viewport 390×844 → expand right sidebar. **Expected:** sidebar behavior is contained within viewport; no unintended document-wide horizontal scroll. **Evidence:** screenshot and scroll dimensions. **Cleanup:** collapse sidebar.

**NAV-011 steps:** Click Settings item in left sidebar. **Expected:** Settings view becomes visible and its navigation item indicates current/active state. **Evidence:** screenshot and `aria-current`. **Cleanup:** return to editor.

**NAV-012 steps:** Open Settings → click Back to editor. **Expected:** editor view is visible and Settings view is hidden. **Evidence:** before/after screenshots. **Cleanup:** none.

## 6. Settings view

### SET — Editor settings

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| SET-001 | P1 | BOTH | Settings view opens from the header. |
| SET-002 | P1 | BOTH | Settings view opens from left navigation. |
| SET-003 | P2 | BOTH | Settings menu and content remain within the view bounds. |
| SET-004 | P1 | BOTH | Line Wrapping toggle changes the active editor's wrapping. |
| SET-005 | P1 | BOTH | Tab Size selection changes inserted indentation width. |
| SET-006 | P1 | BOTH | Indent Unit selection changes inserted indentation characters. |
| SET-007 | P1 | BOTH | Theme selection changes editor theme. |
| SET-008 | P1 | BOTH | Settings survive a page reload. |
| SET-009 | P2 | BOTH | Settings controls have labels and visible focus. |

**SET-001 steps:** Click header Settings control. **Expected:** Settings view appears; editor view is hidden. **Evidence:** screenshot and view visibility. **Cleanup:** return to editor.

**SET-002 steps:** Click left-navigation Settings item. **Expected:** same Settings view opens. **Evidence:** screenshot. **Cleanup:** return to editor.

**SET-003 steps:** Open Settings at 1440×900 → measure menu/content bounds. **Expected:** both columns stay inside the Settings view; no overlapping columns. **Evidence:** screenshot and bounds. **Cleanup:** none.

**SET-004 steps:** Open Settings → toggle Line Wrapping → return to editor → enter a long synthetic line. **Expected:** line wraps when enabled and does not wrap when disabled. **Evidence:** screenshot for each state. **Cleanup:** restore original preference.

**SET-005 steps:** Select Tab Size 4 → enter one indentation action in a disposable editor buffer. **Expected:** inserted indentation is four columns wide. **Evidence:** editor screenshot and text value. **Cleanup:** restore preference and buffer.

**SET-006 steps:** Select Indent Unit as tab → insert indentation. **Expected:** one tab character is inserted. **Evidence:** text representation showing tab. **Cleanup:** restore preference and buffer.

**SET-007 steps:** Select the alternate available theme. **Expected:** editor background, text, and gutter switch to the selected theme without losing content. **Evidence:** before/after screenshots. **Cleanup:** restore original theme.

**SET-008 steps:** Change one harmless setting → reload app → reopen Settings. **Expected:** selected value is restored. **Evidence:** before/after control values. **Cleanup:** restore original preference.

**SET-009 steps:** Tab through each Settings control. **Expected:** label association is meaningful and keyboard focus is visible. **Evidence:** focused screenshots and accessible-name inspection. **Cleanup:** move focus away.

## 7. Editor toolbar

### TOOL — Toolbar controls

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| TOOL-001 | P1 | BOTH | Undo button is visible and has an accessible name. |
| TOOL-002 | P1 | BOTH | Redo button is visible and has an accessible name. |
| TOOL-003 | P1 | BOTH | Clear Active Tab button is visible and named correctly. |
| TOOL-004 | P1 | BOTH | Search button is visible and named correctly. |
| TOOL-005 | P1 | BOTH | Format Document button is visible and named correctly. |
| TOOL-006 | P1 | BOTH | Download Project button is visible and named correctly. |
| TOOL-007 | P1 | BOTH | Import Project control is visible and named correctly. |
| TOOL-008 | P1 | BOTH | Reset Project button is visible and named correctly. |
| TOOL-009 | P2 | BOTH | Toolbar horizontal overflow is contained within the toolbar. |
| TOOL-010 | P2 | BOTH | Toolbar controls show visible keyboard focus. |

For TOOL-001 through TOOL-008, the test is limited to visibility, accessible name, and enabled/disabled appearance. Actual action behavior is tested under its own domain IDs.

**TOOL-001 steps:** Inspect toolbar → locate Undo. **Expected:** one visible Undo control with accessible name “Undo”. **Evidence:** toolbar screenshot and accessible name. **Cleanup:** none.

**TOOL-002 steps:** Inspect toolbar → locate Redo. **Expected:** one visible Redo control with accessible name “Redo”. **Evidence:** screenshot. **Cleanup:** none.

**TOOL-003 steps:** Inspect toolbar → locate Clear active tab. **Expected:** control is visible and named “Clear active tab”. **Evidence:** screenshot. **Cleanup:** none.

**TOOL-004 steps:** Inspect toolbar → locate Search. **Expected:** control is visible and named “Search”. **Evidence:** screenshot. **Cleanup:** none.

**TOOL-005 steps:** Inspect toolbar → locate Format document. **Expected:** control is visible and named “Format document”. **Evidence:** screenshot. **Cleanup:** none.

**TOOL-006 steps:** Inspect toolbar → locate Download project. **Expected:** control is visible and named “Download project”. **Evidence:** screenshot. **Cleanup:** none.

**TOOL-007 steps:** Inspect toolbar → locate Import project. **Expected:** control is visible and associated with the import file input. **Evidence:** screenshot and label/input association. **Cleanup:** none.

**TOOL-008 steps:** Inspect toolbar → locate Reset project. **Expected:** control is visible and named “Reset project”. **Evidence:** screenshot. **Cleanup:** none.

**TOOL-009 steps:** Set viewport 390×844 → inspect toolbar overflow → scroll toolbar horizontally. **Expected:** controls remain within toolbar scroll region; page width does not grow. **Evidence:** before/after screenshots and scroll widths. **Cleanup:** restore toolbar scroll position.

**TOOL-010 steps:** Use Tab to focus each toolbar control. **Expected:** visible focus indicator appears on the focused control. **Evidence:** focused screenshots. **Cleanup:** move focus away.

## 8. Tabs

### TAB — HTML, CSS, and JavaScript tabs

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| TAB-001 | P1 | BOTH | HTML tab is initially active in a fresh profile. |
| TAB-002 | P1 | BOTH | Clicking CSS tab activates only CSS panel. |
| TAB-003 | P1 | BOTH | Clicking JS tab activates only JavaScript panel. |
| TAB-004 | P1 | BOTH | Clicking HTML tab returns to HTML panel. |
| TAB-005 | P1 | BOTH | Active tab has correct selected state and tab index. |
| TAB-006 | P1 | BOTH | Switching tabs preserves each tab's independent content. |
| TAB-007 | P2 | BOTH | Active tab choice is restored after reload. |
| TAB-008 | P2 | BOTH | Tab strip scrolls horizontally without page overflow on narrow viewport. |

**TAB-001 steps:** Open fresh browser profile → load app. **Expected:** HTML tab is active and HTML panel is visible. **Evidence:** screenshot, selected state, visible panel. **Cleanup:** none.

**TAB-002 steps:** Click CSS tab. **Expected:** CSS tab becomes selected and only CSS panel is visible. **Evidence:** screenshot and panel visibility. **Cleanup:** return to HTML.

**TAB-003 steps:** Click JS tab. **Expected:** JS tab becomes selected and only JS panel is visible. **Evidence:** screenshot. **Cleanup:** return to HTML.

**TAB-004 steps:** Click HTML tab. **Expected:** HTML tab and panel become active again. **Evidence:** screenshot. **Cleanup:** none.

**TAB-005 steps:** Inspect active and inactive tab attributes after selecting CSS. **Expected:** active tab has `aria-selected=true` and `tabindex=0`; inactive tabs have `aria-selected=false` and `tabindex=-1`. **Evidence:** DOM attributes. **Cleanup:** return to HTML.

**TAB-006 steps:** Enter unique text in each tab → switch through all tabs. **Expected:** each tab retains only its own text; no cross-tab overwrite. **Evidence:** one screenshot/text capture per tab. **Cleanup:** restore disposable buffers.

**TAB-007 steps:** Select CSS tab → reload app. **Expected:** CSS remains active if the active-tab preference is supported and persisted. **Evidence:** before/after screenshot and stored preference. **Cleanup:** restore default tab.

**TAB-008 steps:** Set viewport 320×720 → scroll tab strip to the last tab. **Expected:** all three tabs remain reachable; overflow stays inside tab strip. **Evidence:** screenshots and scroll dimensions. **Cleanup:** restore viewport.

## 9. Editor behavior and synchronization

### EDT — Editor content

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| EDT-001 | P1 | BOTH | Clicking editor content places the caret. |
| EDT-002 | P1 | BOTH | Typing into HTML updates the HTML buffer. |
| EDT-003 | P1 | BOTH | Typing into CSS updates the CSS buffer. |
| EDT-004 | P1 | BOTH | Typing into JavaScript updates the JS buffer. |
| EDT-005 | P1 | BOTH | Switching away and back preserves the caret/content state as implemented. |
| EDT-006 | P1 | BOTH | Long editor lines scroll within the editor host. |
| EDT-007 | P2 | BOTH | Editor focus indicator is visible. |
| EDT-008 | P1 | BOTH | HTML, CSS, and JS editor contents remain independent during sequential editing. |

**EDT-001 steps:** Click inside visible code text. **Expected:** caret appears at clicked position and editor receives focus. **Evidence:** screenshot and active element. **Cleanup:** none.

**EDT-002 steps:** Select HTML tab → type `<!-- qa-html -->`. **Expected:** HTML textarea/source buffer contains the exact marker. **Evidence:** editor text and buffer value. **Cleanup:** remove marker.

**EDT-003 steps:** Select CSS tab → type `/* qa-css */`. **Expected:** CSS buffer contains the exact marker. **Evidence:** editor text and buffer value. **Cleanup:** remove marker.

**EDT-004 steps:** Select JS tab → type `// qa-js`. **Expected:** JS buffer contains the exact marker. **Evidence:** editor text and buffer value. **Cleanup:** remove marker.

**EDT-005 steps:** Enter a unique line → switch to another tab → return. **Expected:** original content remains and no stale/blank editor appears. **Evidence:** before/after screenshots. **Cleanup:** remove test line.

**EDT-006 steps:** Enter a single line longer than 400 characters → inspect editor host. **Expected:** long content can be reached by horizontal editor scrolling; it does not expand the entire page. **Evidence:** screenshot and scroll dimensions. **Cleanup:** clear synthetic line.

**EDT-007 steps:** Focus editor using mouse, then keyboard. **Expected:** focus is visibly indicated without obscuring code. **Evidence:** focused screenshot. **Cleanup:** move focus away.

**EDT-008 steps:** Enter a different marker in HTML, CSS, and JS → read each tab's content. **Expected:** all three exact markers remain in their corresponding tabs only. **Evidence:** three text captures. **Cleanup:** restore disposable buffers.

## 10. History and clearing

### HIS — Undo, Redo, Clear, and Reset

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| HIS-001 | P1 | BOTH | Undo reverses the most recent normal edit in the active tab. |
| HIS-002 | P1 | BOTH | Redo reapplies the most recently undone normal edit. |
| HIS-003 | P1 | BOTH | Undo in one tab does not undo an edit in another tab. |
| HIS-004 | P1 | BOTH | Clear Active Tab requires confirmation. |
| HIS-005 | P1 | BOTH | Confirmed Clear empties only the active tab. |
| HIS-006 | P1 | BOTH | Cancelling Clear leaves the active tab unchanged. |
| HIS-007 | P0 | BOTH | One Undo after Project Reset restores HTML, CSS, and JS together. |
| HIS-008 | P0 | BOTH | One Redo after coordinated Reset clears HTML, CSS, and JS together. |
| HIS-009 | P1 | BOTH | Normal edit Undo after a coordinated Reset sequence does not corrupt other tab history. |

**HIS-001 steps:** In CSS tab, append `/* undo-check */` → invoke Undo once. **Expected:** only that latest edit is removed. **Evidence:** before/after CSS text. **Cleanup:** restore initial text.

**HIS-002 steps:** Complete HIS-001 → invoke Redo once. **Expected:** removed marker is restored. **Evidence:** before/after text. **Cleanup:** remove marker.

**HIS-003 steps:** Add marker to HTML → add different marker to CSS → activate HTML → Undo once. **Expected:** HTML's latest edit is undone; CSS marker remains unchanged. **Evidence:** HTML and CSS values. **Cleanup:** restore buffers.

**HIS-004 steps:** Put disposable text in active tab → click Clear active tab. **Expected:** confirmation dialog appears; content remains until confirmation. **Evidence:** dialog screenshot. **Cleanup:** cancel dialog.

**HIS-005 steps:** Put unique markers in all tabs → activate CSS → confirm Clear active tab. **Expected:** CSS becomes empty; HTML and JS remain byte-for-byte unchanged. **Evidence:** all three buffer values. **Cleanup:** restore buffers.

**HIS-006 steps:** Put marker in active tab → click Clear → cancel confirmation. **Expected:** marker remains unchanged. **Evidence:** dialog and buffer value. **Cleanup:** remove marker.

**HIS-007 steps:** Put unique markers in all three tabs → click Project Reset → confirm → invoke Undo once. **Expected:** all three original markers return in one operation without switching tabs to invoke additional Undo. **Evidence:** values of all three buffers after one Undo. **Cleanup:** restore disposable buffers.

**HIS-008 steps:** Complete HIS-007 → invoke Redo once. **Expected:** all three buffers become empty again in one operation. **Evidence:** values of all three buffers. **Cleanup:** restore disposable buffers after the scenario.

**HIS-009 steps:** Add an edit in HTML and another in CSS → perform Reset → Undo Reset → switch tabs and inspect histories. **Expected:** pre-reset per-tab edit history remains coherent; no unrelated tab loses or duplicates content. **Evidence:** per-tab values after each step. **Cleanup:** restore disposable buffers.

## 11. File operations

### FILE — Import, download, and email

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| FILE-001 | P1 | BOTH | Import control opens a file picker. |
| FILE-002 | P1 | BOTH | Valid HTML import populates the supported editor buffers. |
| FILE-003 | P1 | BOTH | Unsupported file extension is rejected. |
| FILE-004 | P1 | BOTH | Import larger than the documented 10 MB limit is rejected. |
| FILE-005 | P1 | BOTH | Import failure preserves existing editor content. |
| FILE-006 | P1 | BOTH | Dragging a valid HTML file over the editor shows the drag-over state. |
| FILE-007 | P1 | BOTH | Dropping a valid HTML file imports it. |
| FILE-008 | P1 | BOTH | Download Project creates a downloadable project file. |
| FILE-009 | P1 | BOTH | Exported project contains the expected HTML/CSS/JS buffers. |
| FILE-010 | P2 | WEB | Email action exposes the expected single-file attachment flow. |

**FILE-001 steps:** Click Import Project. **Expected:** native file picker opens and accepts file selection. **Evidence:** screenshot or automation dialog result. **Cleanup:** cancel picker.

**FILE-002 steps:** Prepare a synthetic HTML file containing one style block, one simple classic inline script, and body text → import. **Expected:** supported HTML/CSS/JS content appears in the corresponding buffers. **Evidence:** all three buffers. **Cleanup:** restore buffers.

**FILE-003 steps:** Select `alfacode-qa-sample.txt` for import. **Expected:** import is rejected with a clear error; existing content is unchanged. **Evidence:** notification and buffer values. **Cleanup:** dismiss notification.

**FILE-004 steps:** Select a synthetic file exceeding 10 MB. **Expected:** import is rejected before buffers are changed. **Evidence:** error notification and buffer values. **Cleanup:** delete only the synthetic test file.

**FILE-005 steps:** Seed all tabs with markers → trigger a malformed/unsupported import. **Expected:** all three original markers remain unchanged. **Evidence:** buffer values and error. **Cleanup:** restore buffers.

**FILE-006 steps:** Drag the synthetic HTML file over the editor without dropping. **Expected:** editor shows its documented drag-over visual state. **Evidence:** screenshot. **Cleanup:** move file pointer away.

**FILE-007 steps:** Drop the synthetic HTML file onto the editor. **Expected:** supported content is imported and success feedback appears. **Evidence:** buffer values and notification. **Cleanup:** restore buffers.

**FILE-008 steps:** Seed three distinct markers → click Download Project. **Expected:** browser download begins and a file is created. **Evidence:** download event and actual filename. **Cleanup:** remove downloaded test artifact only.

**FILE-009 steps:** Open downloaded file using a read-only viewer → inspect each tab's exported content. **Expected:** exported content matches the three source buffers. **Evidence:** file contents and source values. **Cleanup:** remove test artifact only.

**FILE-010 steps:** Open email action in Web target → inspect recipient/attachment preparation. **Expected:** single-file email flow uses the intended file attachment and does not silently omit content. **Evidence:** screenshot and attachment metadata; do not send a real email. **Cleanup:** cancel compose.

## 12. Search panel

### SRH — Search behavior and geometry

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| SRH-001 | P1 | BOTH | Search button opens the CodeMirror Search panel. |
| SRH-002 | P1 | BOTH | Search panel appears above editor content. |
| SRH-003 | P1 | BOTH | Search panel width remains 320 CSS px. |
| SRH-004 | P1 | BOTH | Editor pane does not become narrower than Search panel. |
| SRH-005 | P1 | BOTH | Search Close button closes the panel. |
| SRH-006 | P1 | BOTH | Escape closes the Search panel while Search is focused. |
| SRH-007 | P1 | BOTH | Search finds a matching string in the active tab. |
| SRH-008 | P1 | BOTH | Search does not silently search inactive tabs. |
| SRH-009 | P2 | BOTH | Search controls do not overlap each other. |
| SRH-010 | P1 | BOTH | Search panel remains usable at 1024×768. |

**SRH-001 steps:** Click Search toolbar control. **Expected:** CodeMirror Search panel becomes visible. **Evidence:** screenshot and panel visibility. **Cleanup:** close panel.

**SRH-002 steps:** Open Search. **Expected:** Search panel is above the code editor, not below or outside it. **Evidence:** screenshot and panel/editor bounds. **Cleanup:** close panel.

**SRH-003 steps:** Open Search → measure panel width. **Expected:** panel width is 320 CSS px, subject only to documented device scaling. **Evidence:** measured bounding box. **Cleanup:** close panel.

**SRH-004 steps:** Open Search → measure Search panel and editor pane. **Expected:** editor pane width is not less than Search panel width; no horizontal collapse of the editor. **Evidence:** both bounding boxes. **Cleanup:** close panel.

**SRH-005 steps:** Open Search → click its visible Close control. **Expected:** Search panel closes and editor returns to normal layout. **Evidence:** before/after screenshots. **Cleanup:** none.

**SRH-006 steps:** Open Search → focus a Search field → press Escape. **Expected:** Search panel closes. **Evidence:** screenshot and panel visibility. **Cleanup:** none.

**SRH-007 steps:** Put `QA_SEARCH_TOKEN` in active HTML → open Search → enter token. **Expected:** matching occurrence is highlighted in active document. **Evidence:** screenshot and match count. **Cleanup:** remove token.

**SRH-008 steps:** Put token only in CSS → activate HTML → search token. **Expected:** no inactive CSS match is shown while HTML is active. **Evidence:** search result state. **Cleanup:** remove token.

**SRH-009 steps:** Open Search → inspect query, replacement, navigation, and close controls. **Expected:** controls do not overlap or cover one another. **Evidence:** close screenshot and element bounds. **Cleanup:** close panel.

**SRH-010 steps:** Set viewport 1024×768 → open Search. **Expected:** panel remains visible and usable; no overlap with tab strip or header. **Evidence:** screenshot and bounds. **Cleanup:** close panel and restore viewport.

## 13. Format Document

### FMT — HTML/CSS/JS formatting

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| FMT-001 | P1 | BOTH | Format Document formats only the active HTML document. |
| FMT-002 | P1 | BOTH | Format Document formats only the active CSS document. |
| FMT-003 | P1 | BOTH | Format Document formats only the active JavaScript document. |
| FMT-004 | P1 | BOTH | Formatting updates the Preview from the active document pipeline. |
| FMT-005 | P1 | BOTH | One Undo restores the exact pre-format content of the active tab. |
| FMT-006 | P1 | BOTH | One Redo reapplies the formatted active-tab content. |
| FMT-007 | P1 | BOTH | Formatting one tab leaves both inactive tabs unchanged. |
| FMT-008 | P1 | BOTH | Invalid JavaScript formatting failure preserves original source. |
| FMT-009 | P2 | BOTH | Formatting an already formatted document does not create an unnecessary change. |

**FMT-001 steps:** Enter compact nested HTML in HTML tab → click Format Document. **Expected:** HTML becomes readable multiline markup; CSS and JS buffers remain unchanged. **Evidence:** before/after HTML and other buffer values. **Cleanup:** restore buffers.

**FMT-002 steps:** Enter compact CSS declarations in CSS tab → click Format Document. **Expected:** CSS declarations are formatted into separate lines; HTML and JS remain unchanged. **Evidence:** before/after buffers. **Cleanup:** restore buffers.

**FMT-003 steps:** Enter compact valid JavaScript in JS tab → click Format Document. **Expected:** JavaScript formatting is applied; HTML and CSS remain unchanged. **Evidence:** before/after buffers. **Cleanup:** restore buffers.

**FMT-004 steps:** Enter HTML that visibly changes a heading → invoke Format Document on HTML. **Expected:** Preview reflects the current formatted document through the normal update pipeline. **Evidence:** editor and Preview screenshots. **Cleanup:** restore buffers.

**FMT-005 steps:** Record active document exactly → format it → invoke Undo once. **Expected:** active document exactly matches its recorded pre-format string. **Evidence:** exact text comparison. **Cleanup:** restore buffers.

**FMT-006 steps:** Complete FMT-005 → invoke Redo once. **Expected:** formatted text returns exactly. **Evidence:** exact text comparison. **Cleanup:** restore buffers.

**FMT-007 steps:** Seed unique markers in all three tabs → format only CSS. **Expected:** HTML and JS strings remain byte-for-byte identical. **Evidence:** all buffer values. **Cleanup:** restore buffers.

**FMT-008 steps:** Enter invalid JavaScript fixture → click Format Document. **Expected:** English failure notification appears and original source remains byte-for-byte unchanged. **Evidence:** notification and exact buffer comparison. **Cleanup:** restore buffer.

**FMT-009 steps:** Format a valid document → click Format Document again. **Expected:** second invocation leaves document unchanged and does not add a redundant history step. **Evidence:** before/after text and Undo behavior. **Cleanup:** restore buffer.

## 14. Syntax diagnostics

### DIAG — Parser errors

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| DIAG-001 | P1 | BOTH | Invalid HTML produces a syntax diagnostic. |
| DIAG-002 | P1 | BOTH | Correcting invalid HTML clears its diagnostic. |
| DIAG-003 | P1 | BOTH | Invalid CSS produces a syntax diagnostic. |
| DIAG-004 | P1 | BOTH | Correcting invalid CSS clears its diagnostic. |
| DIAG-005 | P1 | BOTH | Invalid JavaScript produces a syntax diagnostic. |
| DIAG-006 | P1 | BOTH | Correcting invalid JavaScript clears its diagnostic. |
| DIAG-007 | P2 | BOTH | Syntax diagnostic severity is visually distinct as an error. |
| DIAG-008 | P2 | BOTH | Diagnostic tooltip identifies the AlfaCode syntax parser source. |

**DIAG-001 steps:** Enter invalid HTML fixture. **Expected:** red/error diagnostic appears at the parser-reported location. **Evidence:** screenshot and tooltip text. **Cleanup:** replace with valid HTML.

**DIAG-002 steps:** Complete DIAG-001 → replace with `<div><span>QA</span></div>`. **Expected:** prior HTML syntax error disappears. **Evidence:** screenshot showing cleared marker. **Cleanup:** restore buffer.

**DIAG-003 steps:** Enter invalid CSS fixture. **Expected:** CSS parser error appears. **Evidence:** screenshot and tooltip. **Cleanup:** replace with valid CSS.

**DIAG-004 steps:** Complete DIAG-003 → replace with `.qa { color: red; }`. **Expected:** prior CSS syntax error disappears. **Evidence:** screenshot. **Cleanup:** restore buffer.

**DIAG-005 steps:** Enter invalid JavaScript fixture. **Expected:** JavaScript parser error appears. **Evidence:** screenshot and tooltip. **Cleanup:** replace with valid JavaScript.

**DIAG-006 steps:** Complete DIAG-005 → replace with `const qaValue = 1;`. **Expected:** prior JavaScript syntax error disappears. **Evidence:** screenshot. **Cleanup:** restore buffer.

**DIAG-007 steps:** Trigger one parser error → inspect gutter/underline/tooltip color and severity. **Expected:** parser error is represented as error (red), not a style warning. **Evidence:** screenshot and diagnostic severity. **Cleanup:** correct fixture.

**DIAG-008 steps:** Hover or focus diagnostic marker. **Expected:** tooltip identifies `AlfaCode syntax parser` and describes the parser error. **Evidence:** tooltip screenshot. **Cleanup:** correct fixture.

## 15. Style and quality lint

### LINT — Style warnings

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| LINT-001 | P2 | BOTH | JavaScript single-quote style warning appears. |
| LINT-002 | P2 | BOTH | Correcting JavaScript quote style clears the warning. |
| LINT-003 | P2 | BOTH | JavaScript unused variable warning appears. |
| LINT-004 | P2 | BOTH | Prefixing an intentionally unused variable with underscore suppresses warning. |
| LINT-005 | P2 | BOTH | JavaScript missing-semicolon warning appears. |
| LINT-006 | P2 | BOTH | Adding JavaScript semicolon clears the warning. |
| LINT-007 | P2 | BOTH | CSS single-quote warning appears. |
| LINT-008 | P2 | BOTH | Duplicate CSS property warning appears. |
| LINT-009 | P2 | BOTH | Removing duplicate CSS property clears the warning. |
| LINT-010 | P2 | BOTH | Missing final CSS declaration semicolon warning appears. |
| LINT-011 | P2 | BOTH | Adding final CSS semicolon clears the warning. |
| LINT-012 | P2 | BOTH | HTML unquoted attribute warning appears. |
| LINT-013 | P2 | BOTH | HTML single-quoted attribute warning appears. |
| LINT-014 | P2 | BOTH | Duplicate HTML attribute warning appears. |
| LINT-015 | P2 | BOTH | Style warning severity is visually distinct from parser error. |
| LINT-016 | P2 | BOTH | Correcting a style warning clears only that warning. |

**LINT-001 steps:** Enter `const qaText = 'hello';`. **Expected:** style warning recommends double quotes. **Evidence:** warning tooltip and source. **Cleanup:** correct quote.

**LINT-002 steps:** Change the string to double quotes. **Expected:** quote warning disappears. **Evidence:** screenshot. **Cleanup:** restore buffer.

**LINT-003 steps:** Enter `const unusedQaValue = 42;`. **Expected:** unused declaration warning identifies the variable. **Evidence:** tooltip. **Cleanup:** remove declaration.

**LINT-004 steps:** Change name to `_unusedQaValue`. **Expected:** unused-variable warning for this declaration is suppressed. **Evidence:** no corresponding warning. **Cleanup:** restore buffer.

**LINT-005 steps:** Enter `const qaValue = 1` as a complete statement. **Expected:** missing semicolon warning appears. **Evidence:** tooltip. **Cleanup:** add semicolon.

**LINT-006 steps:** Add final semicolon. **Expected:** missing-semicolon warning clears. **Evidence:** screenshot. **Cleanup:** restore buffer.

**LINT-007 steps:** Enter CSS containing a single-quoted string. **Expected:** CSS quote-style warning appears. **Evidence:** tooltip. **Cleanup:** correct quote.

**LINT-008 steps:** Enter `.qa { color: red; color: blue; }`. **Expected:** duplicate `color` declaration warning appears. **Evidence:** tooltip. **Cleanup:** remove duplicate.

**LINT-009 steps:** Remove one duplicate declaration. **Expected:** duplicate-property warning clears. **Evidence:** screenshot. **Cleanup:** restore buffer.

**LINT-010 steps:** Enter `.qa { color: red }`. **Expected:** missing trailing semicolon warning appears. **Evidence:** tooltip. **Cleanup:** add semicolon.

**LINT-011 steps:** Add semicolon after final declaration. **Expected:** CSS trailing-semicolon warning clears. **Evidence:** screenshot. **Cleanup:** restore buffer.

**LINT-012 steps:** Enter `<div class=qa></div>`. **Expected:** unquoted attribute value warning appears. **Evidence:** tooltip. **Cleanup:** add quotes.

**LINT-013 steps:** Enter `<div class='qa'></div>`. **Expected:** single-quote attribute warning appears. **Evidence:** tooltip. **Cleanup:** use double quotes.

**LINT-014 steps:** Enter `<div class="a" class="b"></div>`. **Expected:** duplicate class attribute warning appears. **Evidence:** tooltip. **Cleanup:** remove duplicate attribute.

**LINT-015 steps:** Create one style warning and one syntax error in the same applicable document. **Expected:** style warning is yellow/warning and parser error is red/error. **Evidence:** screenshot and severity values. **Cleanup:** correct both.

**LINT-016 steps:** Create two independent style warnings → correct only one. **Expected:** corrected warning disappears while the unrelated warning remains. **Evidence:** before/after diagnostic list. **Cleanup:** correct remaining warning.

## 16. Completion and snippets

### CMP — Suggestions and snippet navigation

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| CMP-001 | P2 | BOTH | HTML completion opens in an HTML context. |
| CMP-002 | P2 | BOTH | CSS completion opens in a CSS context. |
| CMP-003 | P2 | BOTH | JavaScript completion opens in a JS context. |
| CMP-004 | P2 | BOTH | Accepting a completion inserts the selected suggestion. |
| CMP-005 | P2 | BOTH | Escape closes the completion popup without accepting it. |
| CMP-006 | P1 | BOTH | HTML snippet insertion creates its expected template. |
| CMP-007 | P1 | BOTH | CSS snippet insertion creates its expected template. |
| CMP-008 | P1 | BOTH | JavaScript snippet insertion creates its expected template. |
| CMP-009 | P1 | BOTH | Tab moves to the next active snippet placeholder. |
| CMP-010 | P1 | BOTH | Shift+Tab moves to the previous snippet placeholder. |
| CMP-011 | P2 | BOTH | Tab outside an active snippet retains normal editor behavior. |

**CMP-001 steps:** Activate HTML → type a known HTML tag prefix → press Ctrl+Space. **Expected:** HTML-relevant suggestions appear. **Evidence:** popup screenshot and suggestion labels. **Cleanup:** Escape and remove prefix.

**CMP-002 steps:** Activate CSS → enter selector block → type a known property prefix → press Ctrl+Space. **Expected:** CSS property suggestions appear. **Evidence:** popup screenshot. **Cleanup:** Escape and remove prefix.

**CMP-003 steps:** Activate JS → type a known browser/global identifier prefix → press Ctrl+Space. **Expected:** JavaScript/browser API suggestions appear. **Evidence:** popup screenshot. **Cleanup:** Escape and remove prefix.

**CMP-004 steps:** Open a completion list → select a known suggestion → press Enter. **Expected:** selected suggestion is inserted at the cursor. **Evidence:** before/after text. **Cleanup:** remove inserted text.

**CMP-005 steps:** Open completion list → press Escape. **Expected:** popup closes and source text is unchanged. **Evidence:** before/after screenshot and text. **Cleanup:** remove prefix.

**CMP-006 steps:** Activate HTML → type a documented HTML snippet trigger. **Expected:** expected HTML template and placeholder positions are inserted. **Evidence:** text and cursor screenshot. **Cleanup:** remove snippet.

**CMP-007 steps:** Activate CSS → type a documented CSS snippet trigger. **Expected:** expected CSS template is inserted. **Evidence:** text screenshot. **Cleanup:** remove snippet.

**CMP-008 steps:** Activate JS → type a documented JS snippet trigger. **Expected:** expected JS template is inserted. **Evidence:** text screenshot. **Cleanup:** remove snippet.

**CMP-009 steps:** Insert snippet with at least two placeholders → press Tab once. **Expected:** selection/caret advances to next placeholder. **Evidence:** screenshot and selection range. **Cleanup:** exit snippet and remove it.

**CMP-010 steps:** Move to second placeholder → press Shift+Tab. **Expected:** selection/caret returns to previous placeholder. **Evidence:** screenshot and selection range. **Cleanup:** exit snippet and remove it.

**CMP-011 steps:** Ensure no active snippet → press Tab in an ordinary code location. **Expected:** existing normal indentation/navigation behavior occurs; no unexpected Emmet expansion. **Evidence:** before/after text. **Cleanup:** restore buffer.

## 17. Emmet

### EMT — HTML/CSS abbreviation expansion

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| EMT-001 | P1 | BOTH | HTML abbreviation expands with Ctrl+Alt+E. |
| EMT-002 | P1 | BOTH | CSS abbreviation expands with Ctrl+Alt+E. |
| EMT-003 | P1 | BOTH | Emmet does not expand in JavaScript. |
| EMT-004 | P1 | BOTH | Emmet does not expand inside HTML comments. |
| EMT-005 | P1 | BOTH | Emmet does not expand inside HTML attribute values. |
| EMT-006 | P1 | BOTH | Emmet does not expand inside CSS comments or strings. |
| EMT-007 | P1 | BOTH | Emmet does not hijack Tab or Shift+Tab snippet navigation. |
| EMT-008 | P2 | BOTH | Emmet refuses expansion when a non-empty selection exists. |

**EMT-001 steps:** Activate HTML → type `ul>li.qa-item*2` → press Ctrl+Alt+E. **Expected:** nested list markup with two list items is inserted. **Evidence:** resulting HTML. **Cleanup:** remove generated markup.

**EMT-002 steps:** Activate CSS inside a rule → type `m10` → press Ctrl+Alt+E. **Expected:** corresponding margin declaration expands. **Evidence:** resulting CSS. **Cleanup:** remove declaration.

**EMT-003 steps:** Activate JS → type `div.card` → press Ctrl+Alt+E. **Expected:** no HTML expansion occurs. **Evidence:** before/after JS text. **Cleanup:** remove text.

**EMT-004 steps:** Activate HTML → type abbreviation inside `<!-- ... -->` → press shortcut. **Expected:** comment content is not expanded. **Evidence:** before/after text. **Cleanup:** remove comment.

**EMT-005 steps:** Place abbreviation-like text inside an HTML attribute value → press shortcut. **Expected:** attribute value is not transformed. **Evidence:** before/after text. **Cleanup:** restore attribute.

**EMT-006 steps:** Place abbreviation-like text inside CSS comment, then CSS string → press shortcut in each context. **Expected:** neither context expands. **Evidence:** before/after CSS. **Cleanup:** restore buffer.

**EMT-007 steps:** Insert a snippet with placeholders → use Tab and Shift+Tab. **Expected:** placeholder navigation works and Emmet does not intercept either key. **Evidence:** selection/caret screenshots. **Cleanup:** remove snippet.

**EMT-008 steps:** Select a non-empty text range in HTML → press Ctrl+Alt+E. **Expected:** selected text is not replaced by an Emmet expansion. **Evidence:** before/after selected text. **Cleanup:** clear selection.

## 18. Live Preview

### PRV — Rendering and errors

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| PRV-001 | P1 | BOTH | Initial HTML sample renders in Preview. |
| PRV-002 | P1 | BOTH | HTML text edit updates Preview. |
| PRV-003 | P1 | BOTH | CSS edit updates Preview styling. |
| PRV-004 | P1 | BOTH | JavaScript executes in Preview context. |
| PRV-005 | P1 | BOTH | Preview updates after switching active tabs and editing. |
| PRV-006 | P1 | BOTH | Preview runtime error is reported without blanking the editor. |
| PRV-007 | P2 | BOTH | Preview iframe remains within its panel bounds. |
| PRV-008 | P1 | BOTH | Preview does not display stale content after a successful format operation. |

**PRV-001 steps:** Load app with default sample content. **Expected:** Preview shows the rendered sample, not a blank frame. **Evidence:** Preview screenshot. **Cleanup:** none.

**PRV-002 steps:** Change HTML heading to `QA Preview Updated`. **Expected:** Preview heading changes to the exact new text. **Evidence:** editor and Preview screenshots. **Cleanup:** restore HTML.

**PRV-003 steps:** Add `.qa-preview { color: rgb(1, 2, 3); }` and apply class to preview content. **Expected:** visible preview element receives that computed color. **Evidence:** screenshot and computed style. **Cleanup:** restore HTML/CSS.

**PRV-004 steps:** Enter a harmless script that sets a known text node to `JS_OK`. **Expected:** Preview displays `JS_OK`; parent editor remains usable. **Evidence:** Preview screenshot and console. **Cleanup:** remove script.

**PRV-005 steps:** Edit HTML → activate CSS → change a visible property. **Expected:** Preview reflects latest combined buffers; no stale prior state. **Evidence:** screenshots after each edit. **Cleanup:** restore buffers.

**PRV-006 steps:** Enter a script that throws a synthetic error. **Expected:** error is reported through the app's documented feedback path; editor remains interactive. **Evidence:** error notification/console and editor screenshot. **Cleanup:** remove script.

**PRV-007 steps:** Inspect Preview at 1440×900 and 390×844. **Expected:** iframe stays within Preview panel; no unintended overlap with toolbar or footer. **Evidence:** bounds and screenshots. **Cleanup:** restore viewport.

**PRV-008 steps:** Enter compact valid HTML that changes visible output → invoke Format Document. **Expected:** Preview remains synchronized with the formatted active buffer. **Evidence:** before/after editor and Preview. **Cleanup:** restore buffer.

## 19. Persistence

### PST — Local persistence and reload

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| PST-001 | P1 | BOTH | HTML content survives reload. |
| PST-002 | P1 | BOTH | CSS content survives reload. |
| PST-003 | P1 | BOTH | JavaScript content survives reload. |
| PST-004 | P1 | BOTH | Each tab restores its own content without cross-tab mixing. |
| PST-005 | P2 | BOTH | Active tab preference survives reload. |
| PST-006 | P1 | BOTH | Preview renders restored content after reload. |

**PST-001 steps:** Enter unique HTML marker → reload app. **Expected:** HTML marker is restored. **Evidence:** before/after exact text. **Cleanup:** remove marker.

**PST-002 steps:** Enter unique CSS marker → reload app. **Expected:** CSS marker is restored. **Evidence:** exact text. **Cleanup:** remove marker.

**PST-003 steps:** Enter unique JS marker → reload app. **Expected:** JS marker is restored. **Evidence:** exact text. **Cleanup:** remove marker.

**PST-004 steps:** Put three different markers in HTML/CSS/JS → reload → inspect each tab. **Expected:** each marker returns only in its original tab. **Evidence:** three values. **Cleanup:** restore buffers.

**PST-005 steps:** Activate CSS → reload app. **Expected:** CSS tab is active after reload when preference storage is available. **Evidence:** selected tab state. **Cleanup:** restore default tab.

**PST-006 steps:** Save HTML that renders a unique heading → reload app. **Expected:** restored Preview displays the same heading. **Evidence:** screenshot. **Cleanup:** restore buffers.

## 20. Responsive layout and geometry

### RSP — Viewport-specific checks

Run every row at the exact viewport shown. Do not substitute another viewport.

| ID | Priority | Target | Viewport | Atomic assertion |
|---|---|---|---:|---|
| RSP-001 | P1 | BOTH | 1440×900 | Full desktop frame has no unintended page overflow. |
| RSP-002 | P1 | BOTH | 1024×768 | Header controls remain reachable. |
| RSP-003 | P1 | BOTH | 768×1024 | Main editor remains visible with sidebars in default state. |
| RSP-004 | P1 | BOTH | 390×844 | Header brand and actions do not overlap. |
| RSP-005 | P1 | BOTH | 390×844 | Editor toolbar remains horizontally usable. |
| RSP-006 | P1 | BOTH | 390×844 | Three editor tabs remain individually reachable. |
| RSP-007 | P1 | BOTH | 390×844 | Left sidebar expanded state does not permanently cover editor controls. |
| RSP-008 | P1 | BOTH | 390×844 | Right sidebar expanded state is contained within viewport. |
| RSP-009 | P1 | BOTH | 390×844 | Settings two-column layout remains operable. |
| RSP-010 | P1 | BOTH | 320×720 | Main app has no unintended document-wide horizontal overflow. |
| RSP-011 | P1 | BOTH | 320×720 | Search panel and editor maintain usable width. |
| RSP-012 | P2 | BOTH | 320×720 | Footer content remains legible and non-overlapping. |
| RSP-013 | P1 | BOTH | 768×1024 | Expanded sidebars do not overlap central editor unexpectedly. |
| RSP-014 | P1 | BOTH | 1024×768 | Search panel does not overlap toolbar or tab strip. |
| RSP-015 | P1 | BOTH | 390×844 | Preview panel remains visible and usable. |

**RSP-001 steps:** Set 1440×900 → inspect complete app. **Expected:** no unintended page overflow, overlap, or clipped critical controls. **Evidence:** full screenshot and scroll dimensions. **Cleanup:** restore viewport.

**RSP-002 steps:** Set 1024×768 → inspect header action strip and focus/scroll each control. **Expected:** all actions are reachable; no control is permanently hidden behind another. **Evidence:** screenshots and bounds. **Cleanup:** restore viewport.

**RSP-003 steps:** Set 768×1024 → keep sidebars in default state → inspect editor. **Expected:** central editor is visible and usable. **Evidence:** screenshot and bounds. **Cleanup:** restore viewport.

**RSP-004 steps:** Set 390×844 → inspect header brand and actions. **Expected:** no collision; action strip can scroll independently. **Evidence:** screenshot and bounds. **Cleanup:** restore viewport.

**RSP-005 steps:** Set 390×844 → scroll editor toolbar horizontally. **Expected:** each toolbar action can be reached without widening the page. **Evidence:** start/end screenshots and scroll widths. **Cleanup:** restore scroll position.

**RSP-006 steps:** Set 390×844 → scroll tab strip from first to last tab. **Expected:** HTML, CSS, JS tabs remain reachable and clickable. **Evidence:** start/end screenshots. **Cleanup:** restore viewport.

**RSP-007 steps:** Set 390×844 → expand left sidebar → attempt to interact with editor. **Expected:** sidebar behavior matches mobile design and can be collapsed; editor remains recoverable. **Evidence:** screenshots. **Cleanup:** collapse sidebar.

**RSP-008 steps:** Set 390×844 → expand right sidebar. **Expected:** right drawer stays within viewport and can be closed. **Evidence:** screenshot and bounds. **Cleanup:** collapse sidebar.

**RSP-009 steps:** Set 390×844 → open Settings. **Expected:** settings navigation and controls remain visible/reachable; no text/control collision. **Evidence:** screenshot and bounds. **Cleanup:** return to editor.

**RSP-010 steps:** Set 320×720 → inspect document scroll width. **Expected:** page does not overflow horizontally; intentional inner scrolling is confined to its own region. **Evidence:** screenshot and dimensions. **Cleanup:** restore viewport.

**RSP-011 steps:** Set 320×720 → open Search → inspect panel and editor width. **Expected:** Search panel stays usable and editor does not collapse below its defined minimum width; overflow is contained. **Evidence:** bounds and screenshot. **Cleanup:** close Search.

**RSP-012 steps:** Set 320×720 → inspect footer. **Expected:** visible footer content does not overlap or become unreadable. **Evidence:** screenshot. **Cleanup:** restore viewport.

**RSP-013 steps:** Set 768×1024 → expand left, then right sidebar (one at a time). **Expected:** each sidebar can be opened/closed without unexpected central overlap or permanent loss of editor access. **Evidence:** separate screenshots. **Cleanup:** collapse both.

**RSP-014 steps:** Set 1024×768 → open Search. **Expected:** Search panel is above editor content and does not cover toolbar or tabs. **Evidence:** screenshot and bounds. **Cleanup:** close Search.

**RSP-015 steps:** Set 390×844 → inspect Preview panel and scroll its own content if necessary. **Expected:** Preview remains visible/reachable and does not cover editor controls. **Evidence:** screenshot and bounds. **Cleanup:** restore viewport.

## 21. Keyboard and accessibility basics

### A11Y — Focus, semantics, and keyboard access

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| A11Y-001 | P1 | BOTH | All toolbar buttons can be reached by keyboard. |
| A11Y-002 | P1 | BOTH | Tab controls expose tablist/tab roles and selected state. |
| A11Y-003 | P1 | BOTH | Sidebar toggle buttons expose expanded state. |
| A11Y-004 | P2 | BOTH | Sidebar resizers expose separator role and orientation. |
| A11Y-005 | P1 | BOTH | Focus indicator is visible on the active interactive element. |
| A11Y-006 | P2 | BOTH | Icon-only controls have accessible names. |
| A11Y-007 | P2 | BOTH | Settings controls have associated labels. |
| A11Y-008 | P2 | BOTH | No keyboard trap occurs while opening and closing Search. |

**A11Y-001 steps:** Use Tab from page start through toolbar. **Expected:** each toolbar action receives keyboard focus in a predictable order. **Evidence:** focus sequence and screenshots. **Cleanup:** move focus away.

**A11Y-002 steps:** Inspect tablist and each tab role/attributes. **Expected:** one tablist contains three tabs; selected state matches visible panel. **Evidence:** accessibility tree/DOM attributes. **Cleanup:** none.

**A11Y-003 steps:** Inspect each sidebar toggle. **Expected:** button accessible name describes action and `aria-expanded` matches current state. **Evidence:** attributes before/after toggle. **Cleanup:** restore default.

**A11Y-004 steps:** Inspect both resizers. **Expected:** each has separator role, vertical orientation, accessible label, and keyboard focusability. **Evidence:** accessibility tree/attributes. **Cleanup:** none.

**A11Y-005 steps:** Focus one button, one tab, and one resizer using keyboard. **Expected:** each focused element has a visible indicator. **Evidence:** screenshots. **Cleanup:** move focus away.

**A11Y-006 steps:** Enumerate icon-only buttons. **Expected:** each actionable icon-only control has a non-empty accessible name. **Evidence:** accessibility tree listing. **Cleanup:** none.

**A11Y-007 steps:** Inspect Settings form controls. **Expected:** each control has a programmatically associated label. **Evidence:** accessibility tree or label association. **Cleanup:** none.

**A11Y-008 steps:** Open Search with keyboard shortcut → close with Escape → continue Tab navigation. **Expected:** focus returns/remains in a usable location and Tab navigation continues; no trapped focus. **Evidence:** focus sequence. **Cleanup:** none.

## 22. Web/Standalone parity and offline

### PAR — Build parity

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| PAR-001 | P1 | BOTH | Both targets show the same core editor regions. |
| PAR-002 | P1 | BOTH | Toolbar control set matches between Web and Standalone. |
| PAR-003 | P1 | BOTH | HTML/CSS/JS tab behavior matches between targets. |
| PAR-004 | P1 | BOTH | Settings options match between targets. |
| PAR-005 | P1 | BOTH | Core editor formatting behavior matches between targets. |
| PAR-006 | P1 | BOTH | Preview rendering behavior matches between targets. |
| PAR-007 | P1 | BOTH | Standalone contains required bundled application assets. |

**PAR-001 steps:** Open WEB and STANDALONE at 1440×900 → capture full screenshots. **Expected:** header, navigation, editor, Preview, and footer regions are present in both. **Evidence:** paired screenshots. **Cleanup:** close both contexts.

**PAR-002 steps:** Enumerate visible toolbar controls in each target. **Expected:** same core toolbar controls and order. **Evidence:** paired screenshots and accessible-name lists. **Cleanup:** none.

**PAR-003 steps:** Switch through HTML, CSS, and JS in both targets. **Expected:** each target activates the corresponding panel. **Evidence:** paired screenshots. **Cleanup:** none.

**PAR-004 steps:** Open Settings in both targets. **Expected:** same four editor settings are available. **Evidence:** paired screenshots and control labels. **Cleanup:** restore settings.

**PAR-005 steps:** Format the same synthetic HTML document in each target. **Expected:** resulting formatted text is equivalent. **Evidence:** exact output comparison. **Cleanup:** restore buffers.

**PAR-006 steps:** Enter the same preview sample in each target. **Expected:** rendered output is equivalent. **Evidence:** paired screenshots and visible text. **Cleanup:** restore buffers.

**PAR-007 steps:** Inspect Standalone network requests and document resources. **Expected:** CodeMirror, application logic, and styles needed for startup are embedded/available locally; no runtime CDN dependency is requested. **Evidence:** network log and source/resource inspection. **Cleanup:** close context.

### OFF — Offline Standalone

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| OFF-001 | P0 | STANDALONE | Standalone opens with external network disabled. |
| OFF-002 | P0 | STANDALONE | HTML editing works offline. |
| OFF-003 | P0 | STANDALONE | CSS editing works offline. |
| OFF-004 | P0 | STANDALONE | JavaScript editing works offline. |
| OFF-005 | P0 | STANDALONE | Preview works offline. |
| OFF-006 | P1 | STANDALONE | Formatting works offline. |
| OFF-007 | P1 | STANDALONE | Diagnostics and style lint work offline. |
| OFF-008 | P1 | STANDALONE | Completion and snippets work offline. |
| OFF-009 | P1 | STANDALONE | Emmet works offline. |
| OFF-010 | P0 | STANDALONE | Reload while offline restores the app without remote requests. |

**OFF-001 steps:** Disable external network while retaining local file access → open Standalone file. **Expected:** app loads without external requests or network errors that prevent startup. **Evidence:** screenshot and network log. **Cleanup:** close context and restore network.

**OFF-002 steps:** While offline, enter HTML marker. **Expected:** HTML editor accepts and retains input. **Evidence:** screenshot and buffer value. **Cleanup:** restore buffer.

**OFF-003 steps:** While offline, enter CSS marker. **Expected:** CSS editor accepts and retains input. **Evidence:** screenshot and buffer value. **Cleanup:** restore buffer.

**OFF-004 steps:** While offline, enter JS marker. **Expected:** JS editor accepts and retains input. **Evidence:** screenshot and buffer value. **Cleanup:** restore buffer.

**OFF-005 steps:** While offline, enter simple HTML heading. **Expected:** Preview renders the heading. **Evidence:** Preview screenshot. **Cleanup:** restore buffers.

**OFF-006 steps:** While offline, format a valid HTML fixture. **Expected:** formatting completes without a network request. **Evidence:** output and network log. **Cleanup:** restore buffer.

**OFF-007 steps:** While offline, enter one known parser error and one style warning fixture. **Expected:** both local diagnostic systems report their messages. **Evidence:** tooltip screenshots and network log. **Cleanup:** correct fixtures.

**OFF-008 steps:** While offline, invoke a known completion and snippet. **Expected:** suggestions/template appear without external network access. **Evidence:** popup and resulting text. **Cleanup:** restore buffer.

**OFF-009 steps:** While offline, expand one HTML and one CSS Emmet abbreviation. **Expected:** both expand without external requests. **Evidence:** resulting source and network log. **Cleanup:** restore buffers.

**OFF-010 steps:** While offline, reload Standalone. **Expected:** app initializes and previously persisted test content is restored without external requests. **Evidence:** screenshot, storage value, and network log. **Cleanup:** restore test storage/buffers.

## 23. Error handling and recovery

### ERR — Safe failure paths

| ID | Priority | Target | Atomic assertion |
|---|---|---|---|
| ERR-001 | P1 | BOTH | A malformed imported document does not silently erase existing buffers. |
| ERR-002 | P1 | BOTH | Formatter failure preserves source. |
| ERR-003 | P1 | BOTH | Preview runtime error does not disable editor input. |
| ERR-004 | P1 | BOTH | Dismissing an error notification leaves editor content unchanged. |
| ERR-005 | P1 | BOTH | Recovering from a parser error clears the stale diagnostic. |

**ERR-001 steps:** Seed all buffers → import malformed synthetic HTML. **Expected:** app reports failure or imports only documented supported portions; existing unrelated content is not silently erased. **Evidence:** notification and all buffers. **Cleanup:** restore buffers.

**ERR-002 steps:** Enter invalid JavaScript → invoke Format Document. **Expected:** original source remains byte-for-byte unchanged and a clear failure message appears. **Evidence:** source comparison and notification. **Cleanup:** restore buffer.

**ERR-003 steps:** Trigger a Preview runtime error → type a harmless character in editor. **Expected:** editor still accepts input. **Evidence:** console/error view and editor value. **Cleanup:** remove fixture.

**ERR-004 steps:** Trigger a non-destructive error notification → dismiss it. **Expected:** notification closes; editor buffer is unchanged. **Evidence:** before/after screenshot and text. **Cleanup:** none.

**ERR-005 steps:** Trigger parser error → correct source. **Expected:** old diagnostic disappears and no stale error remains. **Evidence:** diagnostic list before/after. **Cleanup:** restore buffer.

## 24. Coverage boundaries and adding tests

- This catalogue is a structured baseline, not a claim that every possible input, browser, operating system, assistive technology, or device has been covered.
- A feature not present in the current product should not be tested as though it exists. Record it as out of scope or propose a separate requirement.
- A scenario requiring real email delivery, external account access, production credentials, or destructive user data must not be executed without explicit permission.
- When a new distinct assertion is required, append the next unused sequence number under the correct domain. Never renumber or recycle existing IDs.
- When one scenario fails, keep neighboring scenarios independent; do not mark the entire domain failed or passed without running its other IDs.
- WO-004/005/008/009/010/011 are separate implementation work orders. These catalogue scenarios do not close or modify those records.

## 25. Catalogue maintenance

For each future catalogue revision, record the date, reason, added/retired IDs (retired IDs remain reserved), and the work order authorizing the change. The execution report must retain the catalogue version used by each run.
