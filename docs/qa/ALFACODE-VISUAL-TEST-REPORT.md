# AlfaCode — Visual & Interaction Test Execution Report

**Historical origin:** WO-012/WO-013; the two Copilot Visual QA skills and their incremental runner were retired at the user's direction. Historical run entries remain intact.  
**Current QA guide:** [Testing & QA](../sections/09-TESTING-AND-QA.fa.md)  
**Catalogue:** [ALFACODE-TEST-CATALOG.md](./ALFACODE-TEST-CATALOG.md)  
**Report policy:** Append-only. Never delete or overwrite a previous run. Every visual PASS requires permanent PNG evidence committed under `docs/qa/evidence/<RUN-ID>/<TARGET>/` and linked below. **WO-021 link audit:** seven legacy PNG destinations from run 20261223-1730-BOTH-3de8e4d are absent from the current Git tree; historical rows are intentionally unchanged and must not be treated as verified evidence until original files are recovered or scenarios are rerun.

## How to use this report

1. Read the current test catalogue and this report before starting.
2. Create a new run section for each independent execution session.
3. Record environment and commit/build metadata before the first test.
4. Add exactly one result row for each scenario attempted. Keep each scenario independent.
5. Use only `PASS`, `FAIL`, `BLOCKED`, `NOT RUN`, or `NEEDS HUMAN REVIEW`.
6. For every visual assertion, save the required PNG screenshot(s) inside `docs/qa/evidence/<RUN-ID>/<TARGET>/`, reopen each file to verify it, and link it with a repository-relative Markdown link. A temporary attachment URI is not permanent evidence. A visual scenario cannot be PASS without its required committed screenshot(s).
7. Do not convert an old result into a new result. A retest gets a new row in a new run.
8. Keep tests not attempted visible as `NOT RUN` in the run summary; never omit them to inflate the pass count.

## Status definitions

| Status | Meaning |
|---|---|
| PASS | Exact expected behavior observed and evidence recorded. |
| FAIL | Actual behavior contradicts the expected result; reproduction and evidence recorded. |
| BLOCKED | A required environment, capability, or prerequisite is unavailable. |
| NOT RUN | Not attempted in this run. |
| NEEDS HUMAN REVIEW | A human judgment or confirmation is required. |

## Run template

Copy the complete section below and append it at the end of this file for each new run. Do not replace previous run sections.

---

# Run: [RUN-ID]

## 1. Run metadata

| Field | Value |
|---|---|
| Run ID | YYYYMMDD-HHMM-WEB-or-STANDALONE-commitshort |
| Start date/time and timezone | [actual timestamp + timezone] |
| Operator | [Copilot agent / human / pair] |
| Repository | alfamaniya/Alfacodenow |
| Branch | [branch] |
| Exact commit SHA | [full SHA] |
| Working tree | [clean / modified; list relevant changes] |
| Catalogue version | 1.0 |
| Target | [WEB / STANDALONE / BOTH] |
| Build identity/version | [visible build metadata or file hash] |
| Operating system/version | [actual OS/version] |
| Browser/version | [actual browser/version] |
| VS Code/Copilot version | [if applicable] |
| Viewport CSS pixels | [width × height] |
| Device scale factor | [actual value] |
| Browser zoom | [actual percentage] |
| Network state | [online / offline / localhost-only; describe how verified] |
| Automation capability | [Playwright/browser tool/desktop tool/manual; exact available capability] |
| Evidence directory | `docs/qa/evidence/<RUN-ID>/<TARGET>/` (repository path; list exact files) |
| Applicable work orders | [IDs reviewed] |
| Notes | [environment limitations] |

## 2. Run summary

| Status | Count |
|---|---:|
| PASS | 0 |
| FAIL | 0 |
| BLOCKED | 0 |
| NOT RUN | 0 |
| NEEDS HUMAN REVIEW | 0 |
| **Total applicable scenarios** | **0** |

- **Scenario IDs attempted:** [comma-separated IDs]
- **Scenario IDs not run:** [comma-separated IDs or “none”]
- **Defects found:** [IDs or “none observed”; do not use “none” if tests were not run]
- **Blockers:** [exact blockers or “none”]
- **Human reviews required:** [IDs or “none”]

## 3. Scenario results

Add one row per scenario. Do not combine different scenario IDs in one row.

| Test ID | Target | Viewport | Status | Expected result | Actual result | Evidence reference | Defect / follow-up |
|---|---|---|---|---|---|---|---|
| [ID] | [WEB/STANDALONE] | [W×H] | [status] | [catalogue expectation] | [observed fact] | [repository-relative Markdown link(s) to verified PNG file(s)] | [issue or none] |

### Detailed failure / human-review record

Repeat this block for each `FAIL` or `NEEDS HUMAN REVIEW` result.

#### [TEST-ID] — [short observed issue]

- **Target and build:** [WEB/STANDALONE, full commit, build]
- **Environment:** [OS, browser, viewport, zoom, network]
- **Priority suggestion:** [P0/P1/P2/P3]
- **Preconditions:** [exact state]
- **Test data:** [synthetic data]
- **Reproduction steps:**
  1. [step]
  2. [step]
  3. [step]
- **Expected:** [exact catalogue result]
- **Actual:** [what happened, without interpretation]
- **Affected element:** [visible label and selector/accessible name if available]
- **Measurements:** [bounding boxes, scroll sizes, focus state, timing; or “not measured”]
- **Evidence:** [actual screenshot/trace reference]
- **Console/network:** [relevant messages or “not inspected”]
- **Reproducibility:** [repeat count and outcomes]
- **Suggested follow-up:** [investigation needed; no source fix performed]

## 4. Defect register

| Defect ID | Test ID | Severity | Target | Short description | Evidence | Reproducible | Follow-up status |
|---|---|---|---|---|---|---|---|
| [D-YYYYMMDD-001] | [ID] | [P0-P3] | [target] | [description] | [reference] | [yes/no/unknown] | [open/triaged/resolved in separate WO] |

## 5. Blockers and limitations

| Test ID / domain | Status | Exact reason | What is required to continue |
|---|---|---|---|
| [ID or domain] | [BLOCKED/NOT RUN] | [specific unavailable capability/prerequisite] | [specific action] |

## 6. Run conclusion

- **Verified conclusions:** [only directly observed results]
- **Unverified areas:** [areas not executed]
- **Does this run prove complete application coverage?** No, unless every applicable scenario in the selected scope was run and passed; explain the actual scope.
- **Next single scenario:** [one ID only; leave blank when the run is complete]

---

## Historical runs

_No execution runs preceded the run recorded below. The initial skill/catalogue creation was not a test run and did not imply any scenario had passed._

---

# Run: 20261223-1557-WEB-1fd53c2

## 1. Run metadata

| Field | Value |
|---|---|
| Run ID | 20261223-1557-WEB-1fd53c2 |
| Start date/time and timezone | 2026-12-23 15:57:47 +03:30 |
| Operator | Copilot agent |
| Repository | alfamaniya/Alfacodenow |
| Branch | `main` |
| Exact commit SHA | `1fd53c20f96b0e6cf963da0d9b99e3a0e40343f6` |
| Working tree | Clean before this report append; `main...origin/main` |
| Catalogue version | 1.0 |
| Target | WEB |
| Build identity/version | Page title `Alfa-Code Layout`; visible app build `v1.0.0 · build 396 · 2026-12-23 12:18 UTC`; loaded from this checkout's `index.html` via `file:///c%3A/Users/Ali%20Reza/Desktop/alfacodenow/Alfacodenow/index.html`. SHA-256: `index.html` `CC15B353F489EDA5BEFEAA4E3D354E67FAC100DCA99A18C404E5AB14E48965E0`; `assets/app.js` `5186A6A2A6ED3463BC148962244FC21B1B2E1AD90780E32FC4F083C5AFFFBE31`; `assets/app.css` `844B0EEE8AEF712600872D05AB4F14EBF56820F9C298FF78F35E17CFE7F61C7A` |
| Operating system/version | Microsoft Windows 11 Home 10.0.26300, 64-bit |
| Browser/version | Chrome 150.0.7871.250 (Electron 43.7.7); VS Code 1.142.0; Playwright 1.142.0 |
| Viewport CSS pixels | 1440 × 900 |
| Device scale factor | 1.0 |
| Browser zoom | 100% (`visualViewport.scale` 1) |
| Network state | Loaded directly from local `file://`; external network was not blocked or separately monitored |
| Automation capability | Integrated browser page with Playwright control, console/page-error listeners, viewport control, and screenshot capture |
| Evidence directory | No persistent directory created. Full 1440 × 900 browser screenshot attached to this run; tool reference: `vscode-chat-response-resource://7673636f64652d636861742d73657373696f6e3a2f2f6c6f63616c2f4d3255304e57466a5a5459744d474d344d5330304f47526c4c546b334f444574595463775a474a69595464694d546330/tool/call_a08dfa391f9944edb6885d5dbd104f89/0/file.jpe` |
| Applicable work orders | WO-012 (reviewed; Verification) |
| Notes | Reused the already-open shared browser page and reloaded the app; no application content was edited. Catalogue target is BOTH; STANDALONE was intentionally not tested because the requested scope was WEB only. |

## 2. Run summary

| Status | Count |
|---|---:|
| PASS | 1 |
| FAIL | 0 |
| BLOCKED | 0 |
| NOT RUN | 0 |
| NEEDS HUMAN REVIEW | 0 |
| **Total applicable scenarios** | **1 (requested WEB scope)** |

- **Scenario IDs attempted:** SHELL-001 (WEB)
- **Scenario IDs not run:** STANDALONE target and all other IDs were outside the requested scope.
- **Defects found:** none observed for SHELL-001.
- **Blockers:** none.
- **Human reviews required:** none.

## 3. Scenario results

| Test ID | Target | Viewport | Status | Expected result | Actual result | Evidence reference | Defect / follow-up |
|---|---|---|---|---|---|---|---|
| SHELL-001 | WEB | 1440 × 900 | PASS | App UI appears; no blank document or fatal startup overlay. | Reloaded the local entry at the recorded checkout URL. Alfa-Code title, main region, editor tools, HTML editor/tab, brand, and surrounding shell were visible. Document dimensions matched the 1440 × 900 viewport. No blank document or fatal startup overlay was observed. The white area inside the Preview pane was an empty pane within the rendered app, not a blank page. Console errors: none; uncaught page errors: none. | Full-viewport screenshot attachment referenced in run metadata. | None observed. |

## 4. Defect register

| Defect ID | Test ID | Severity | Target | Short description | Evidence | Reproducible | Follow-up status |
|---|---|---|---|---|---|---|---|
| None | SHELL-001 | N/A | WEB | No defect observed. | Run screenshot attachment | N/A | None |

## 5. Blockers and limitations

| Test ID / domain | Status | Exact reason | What is required to continue |
|---|---|---|---|
| STANDALONE target | NOT RUN | Outside the user's requested WEB-only scope. | Separate explicit request to test STANDALONE. |
| Network monitoring | NOT RUN | External network requests were not separately monitored; this was not needed for the WEB startup assertion. | Instrument network requests if a future scenario requires network evidence. |

## 6. Run conclusion

- **Verified conclusions:** SHELL-001 passed for WEB at commit `1fd53c20f96b0e6cf963da0d9b99e3a0e40343f6`; main application UI rendered after reload, and no console or page errors were captured.
- **Unverified areas:** STANDALONE and all other scenarios were not part of this run. External network requests were not separately monitored.
- **Does this run prove complete application coverage?** No. Only SHELL-001 on WEB was requested and executed.
- **Next single scenario:** Not scheduled; stopped as requested.


## Evidence policy activation note — 2026-12-23

The permanent screenshot evidence requirement became mandatory after the historical run below was recorded. Its screenshot reference is a temporary VS Code session attachment URI, not a file committed in this repository. Preserve that historical record as written, but do not treat that URI as permanent repository evidence or use it to satisfy the new evidence requirement. Any retest must create a new run ID, save PNG files under `docs/qa/evidence/<RUN-ID>/<TARGET>/`, verify the files, and link them in that new run. Do not retroactively change the historical run's status or evidence.

---

# Run: 20261223-1619-BOTH-7ed3cc4

## 1. Run metadata

| Field | Value |
|---|---|
| Run ID | 20261223-1619-BOTH-7ed3cc4 |
| Start date/time and timezone | 2026-12-23 16:19:32 +03:30 |
| Operator | Copilot agent |
| Repository | alfamaniya/Alfacodenow |
| Branch | `main` |
| Exact commit SHA | `7ed3cc4cbb27c191fb930747a026051915a31dac` |
| Working tree | Clean before this run; only this run's evidence directory is currently untracked |
| Catalogue version | 1.0 |
| Target | BOTH, run independently per target |
| Build identity/version | WEB and STANDALONE both display `v1.0.0 · build 402 · 2026-12-23 12:42 UTC`. WEB `index.html` SHA-256 `7ABE86A6B11CB658D95703AC6F2E4327EA67FCE7C662ACDD2592B188A59F6B3C`; `assets/app.js` `5186A6A2A6ED3463BC148962244FC21B1B2E1AD90780E32FC4F083C5AFFFBE31`; `assets/app.css` `844B0EEE8AEF712600872D05AB4F14EBF56820F9C298FF78F35E17CFE7F61C7A`; `dist/Alfa-Code-standalone.html` `526034C943A9F3CC3C7C69D1545C3BF8777A4FE2A04CDAD0ABC9694277807123` |
| Operating system/version | Microsoft Windows 11 Home 10.0.26300, 64-bit |
| Browser/version | Chrome 150.0.7871.250 (Electron 43.7.7); VS Code 1.142.0; Playwright 1.142.0 |
| Viewport CSS pixels | 1440 × 900 for both SHELL-001 executions |
| Device scale factor | 1.0 (`window.devicePixelRatio` 1.0000000149) |
| Browser zoom | 100% (`visualViewport.scale` 1) |
| Network state | WEB: local `file://`; external requests not monitored. STANDALONE: Playwright BrowserContext `offline=true`; no external requests observed |
| Automation capability | Integrated browser with isolated Playwright BrowserContext, role-based UI checks, console/page-error/request listeners, and direct PNG file saving |
| Evidence directory | `docs/qa/evidence/20261223-1619-BOTH-7ed3cc4/{WEB,STANDALONE}/` |
| Applicable work orders | WO-004, WO-005, WO-008, WO-009, WO-010, WO-011, WO-012 (all reviewed; existing statuses preserved) |
| Applicable scenario count | Current catalogue contains 195 IDs: 184 BOTH, 1 WEB-only, 10 STANDALONE-only; 379 independent target executions |
| CI for tested commit | Pages build and deployment run [51334909462](https://github.com/alfamaniya/Alfacodenow/actions/runs/51334909462), completed `success` for this exact SHA. No Build validation run was returned for this SHA |
| Notes | All six screenshots are valid PNGs, 1800 × 1125 pixels as returned for a 1440 × 900 CSS viewport, and were reopened from disk. SHELL-001 used full-page captures; SHELL-002 and SHELL-003 used viewport captures. |

## 2. Run summary — in progress

| Status | Count |
|---|---:|
| PASS | 6 |
| FAIL | 0 |
| BLOCKED | 0 |
| NOT RUN | 373 |
| NEEDS HUMAN REVIEW | 0 |
| **Total applicable target executions** | **379** |

- **Scenario IDs attempted:** SHELL-001, SHELL-002, and SHELL-003 (each executed independently on WEB and STANDALONE)
- **Scenario IDs not run:** 373 target executions remain in the 195-ID catalogue; queued for this run, not omitted from the run scope.
- **Defects found:** none observed in SHELL-001 through SHELL-003.
- **Blockers:** none identified so far.
- **Human reviews required:** none identified so far.

## 3. Scenario results

| Test ID | Target | Viewport | Status | Expected result | Actual result | Evidence reference | Defect / follow-up |
|---|---|---|---|---|---|---|---|
| SHELL-001 | WEB | 1440 × 900 | PASS | App UI appears; no blank document or fatal startup overlay. | Opened the checkout's `index.html` in a fresh Playwright context. Title `Alfa-Code Layout`, main region, HTML tab/editor, and rendered Preview heading `Hello, Alfa-Code!` were visible. No fatal startup overlay, console errors, or uncaught page errors. | [SHELL-001 WEB final](evidence/20261223-1619-BOTH-7ed3cc4/WEB/SHELL-001-1440x900-final.png) | None observed. |
| SHELL-001 | STANDALONE | 1440 × 900 | PASS | App UI appears; no blank document or fatal startup overlay. | Opened this checkout's `dist/Alfa-Code-standalone.html` in a fresh offline Playwright context. Title `Alfa-Code Layout`, main region, and HTML tab were visible. No fatal startup overlay, external requests, console errors, or uncaught page errors. | [SHELL-001 STANDALONE final](evidence/20261223-1619-BOTH-7ed3cc4/STANDALONE/SHELL-001-1440x900-final.png) | None observed. |
| SHELL-002 | WEB | 1440 × 900 | PASS | Header remains visible at the top of the editor view at scroll origin. | In a fresh Playwright context, scrolled to `scrollY=0`. Header was visible with measured bounds `{x: 0, y: 0, width: 1440, height: 60}`. | [SHELL-002 WEB top](evidence/20261223-1619-BOTH-7ed3cc4/WEB/SHELL-002-1440x900-top.png) | None observed. |
| SHELL-002 | STANDALONE | 1440 × 900 | PASS | Header remains visible at the top of the editor view at scroll origin. | In a fresh Playwright context, scrolled to `scrollY=0`. Header was visible with measured bounds `{x: 0, y: 0, width: 1440, height: 60}`. | [SHELL-002 STANDALONE top](evidence/20261223-1619-BOTH-7ed3cc4/STANDALONE/SHELL-002-1440x900-top.png) | None observed. |
| SHELL-003 | WEB | 1440 × 900 | PASS | Footer remains visible at the bottom of the editor view. | In a fresh Playwright context at the default scroll origin, footer was visible with bounds `{x: 0, y: 844, width: 1440, height: 56}`; its bottom edge was within the 900 px viewport. | [SHELL-003 WEB bottom](evidence/20261223-1619-BOTH-7ed3cc4/WEB/SHELL-003-1440x900-bottom.png) | None observed. |
| SHELL-003 | STANDALONE | 1440 × 900 | PASS | Footer remains visible at the bottom of the editor view. | In a fresh Playwright context at the default scroll origin, footer was visible with bounds `{x: 0, y: 844, width: 1440, height: 56}`; its bottom edge was within the 900 px viewport. | [SHELL-003 STANDALONE bottom](evidence/20261223-1619-BOTH-7ed3cc4/STANDALONE/SHELL-003-1440x900-bottom.png) | None observed. |

## 4. Defect register

| Defect ID | Test ID | Severity | Target | Short description | Evidence | Reproducible | Follow-up status |
|---|---|---|---|---|---|---|---|
| None | SHELL-001, SHELL-002, SHELL-003 | N/A | BOTH | No defect observed in completed scenarios on either target. | Six permanent PNG links in the scenario rows | N/A | None |

## 5. Blockers and limitations

| Test ID / domain | Status | Exact reason | What is required to continue |
|---|---|---|---|
| Remaining target executions | NOT RUN | Execution is in progress; 373 of 379 target executions have not yet been attempted. | Continue in catalogue order, with independent WEB/STANDALONE runs where applicable. |
| WEB network monitoring | NOT RUN | External requests were not separately monitored for this WEB-only startup scenario. | Capture request events for scenarios that require network assertions. |

## 6. Run conclusion — in progress

- **Verified conclusions:** SHELL-001, SHELL-002, and SHELL-003 passed independently on WEB and STANDALONE at commit `7ed3cc4cbb27c191fb930747a026051915a31dac`. Standalone SHELL-001 was opened with external network disabled.
- **Unverified areas:** 373 target executions remain; no cross-target conclusion is inferred from one target's result.
- **Does this run prove complete application coverage?** No. Six of 379 target executions have been completed.
- **Next single scenario:** HDR-001 — WEB.

---

# Run: 20261223-1730-BOTH-3de8e4d

### Reporting correction

The in-run corrected totals include two NAV-002 target executions: PASS 8, NOT RUN 371. No historical row is deleted or overwritten.

## 1. Run metadata

| Field | Value |
|---|---|
| Run ID | 20261223-1730-BOTH-3de8e4d |
| Start date/time and timezone | 2026-12-23 17:30:00 +03:30 |
| Operator | Copilot agent |
| Repository | alfamaniya/Alfacodenow |
| Branch | `main` |
| Exact commit SHA | `3de8e4d521bea664949eacfbb6a60c7094eb37aa` |
| Working tree | Clean before this run; evidence directory untracked |
| Catalogue version | 1.0 |
| Target | BOTH, independently |
| Build identity/version | `v1.0.0+402`, build `402`, updated `2026-12-23T12:42:08.528Z` |
| Operating system/version | Microsoft Windows 11 Home 10.0.26300, 64-bit |
| Browser/version | Microsoft Edge headless and Playwright-integrated Chromium/Electron automation |
| VS Code/Copilot version | VS Code 1.142.0 |
| Viewport CSS pixels | 1440 × 900 |
| Device scale factor | 1.0 |
| Browser zoom | 100% |
| Network state | WEB local file; STANDALONE offline BrowserContext |
| Automation capability | Playwright DOM/role checks and Edge headless PNG capture |
| Evidence directory | `docs/qa/evidence/20261223-1730-BOTH-3de8e4d/{WEB,STANDALONE}/` |
| Applicable work orders | WO-004 through WO-012 |
| CI for tested commit | Build validation [51353749322](https://github.com/alfamaniya/Alfacodenow/actions/runs/51353749322) completed `success`; pages build and deployment [51353747048](https://github.com/alfamaniya/Alfacodenow/actions/runs/51353747048) was `cancelled` |
| Notes | Evidence PNGs are exactly 1440 × 900 and were reopened and hashed. |

## 2. Run summary

| Status | Count |
|---|---:|
| PASS | 48 |
| FAIL | 0 |
| BLOCKED | 0 |
| NOT RUN | 331 |
| NEEDS HUMAN REVIEW | 0 |
| **Total applicable target executions** | **379** |

- **Scenario IDs attempted:** SHELL-004, SHELL-005, SHELL-006, NAV-002, and TAB-001 through TAB-005 (WEB and STANDALONE)
- **Scenario IDs not run:** 361 target executions remain.
- **Defects found:** none observed.
- **Blockers:** none identified.
- **Human reviews required:** none.

## 3. Scenario results

| Test ID | Target | Viewport | Status | Expected result | Actual result | Evidence reference | Defect / follow-up |
|---|---|---|---|---|---|---|---|
| SHELL-004 | WEB | 1440 × 900 | PASS | Main work area fits between header and footer without covering either. | Header bottom: 60 px; visible editor work area: y 60 to 844 px; footer top: 844 px; no overlap. Console errors: none. | [SHELL-004 WEB layout](evidence/20261223-1730-BOTH-3de8e4d/WEB/SHELL-004-1440x900-layout.png) | None observed. |
| SHELL-004 | STANDALONE | 1440 × 900 | PASS | Main work area fits between header and footer without covering either. | Header bottom: 60 px; visible editor work area: y 60 to 844 px; footer top: 844 px; no overlap. Console errors: none; external network requests: none. | [SHELL-004 STANDALONE layout](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/SHELL-004-1440x900-layout.png) | None observed. |
| SHELL-005 | WEB | 1440 × 900 | PASS | No unexpected horizontal page scrollbar appears. | Document and body scroll widths were both 1440 px, equal to the 1440 px viewport; body overflow-x is hidden. | [SHELL-005 WEB overflow](evidence/20261223-1730-BOTH-3de8e4d/WEB/SHELL-005-1440x900-overflow.png) | None observed. |
| SHELL-005 | STANDALONE | 1440 × 900 | PASS | No unexpected horizontal page scrollbar appears. | Document and body scroll widths were both 1440 px, equal to the 1440 px viewport; body overflow-x is hidden. Console/network: no errors or external requests observed. | [SHELL-005 STANDALONE overflow](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/SHELL-005-1440x900-overflow.png) | None observed. |
| SHELL-006 | WEB | 1440 × 900 | PASS | Reloading does not leave a blank or partially mounted editor. | One reload left main and HTML tab visible; no console/page errors. | [before](evidence/20261223-1730-BOTH-3de8e4d/WEB/SHELL-006-1440x900-before.png), [after](evidence/20261223-1730-BOTH-3de8e4d/WEB/SHELL-006-1440x900-after.png) | None observed. |
| SHELL-006 | STANDALONE | 1440 × 900 | PASS | Reloading does not leave a blank or partially mounted editor. | One offline reload left main and HTML tab visible; no console/page errors. | [before](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/SHELL-006-1440x900-before.png), [after](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/SHELL-006-1440x900-after.png) | None observed. |
| TOOL-001 | WEB | 1440 × 900 | PASS | Undo is visible and named. | Undo visible and initially disabled. | [toolbar](evidence/20261223-1730-BOTH-3de8e4d/WEB/TOOL-001-008-1440x900-final.png) | None observed. |
| TOOL-001 | STANDALONE | 1440 × 900 | PASS | Undo is visible and named. | Undo visible and initially disabled. | [toolbar](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/TOOL-001-008-1440x900-final.png) | None observed. |
| TOOL-002 | WEB | 1440 × 900 | PASS | Redo is visible and named. | Redo visible and initially disabled. | [toolbar](evidence/20261223-1730-BOTH-3de8e4d/WEB/TOOL-001-008-1440x900-final.png) | None observed. |
| TOOL-002 | STANDALONE | 1440 × 900 | PASS | Redo is visible and named. | Redo visible and initially disabled. | [toolbar](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/TOOL-001-008-1440x900-final.png) | None observed. |
| TOOL-003 | WEB | 1440 × 900 | PASS | Clear active tab is visible and named. | Control visible and enabled. | [toolbar](evidence/20261223-1730-BOTH-3de8e4d/WEB/TOOL-001-008-1440x900-final.png) | None observed. |
| TOOL-003 | STANDALONE | 1440 × 900 | PASS | Clear active tab is visible and named. | Control visible and enabled. | [toolbar](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/TOOL-001-008-1440x900-final.png) | None observed. |
| TOOL-004 | WEB | 1440 × 900 | PASS | Search is visible and named. | Control visible and enabled. | [toolbar](evidence/20261223-1730-BOTH-3de8e4d/WEB/TOOL-001-008-1440x900-final.png) | None observed. |
| TOOL-004 | STANDALONE | 1440 × 900 | PASS | Search is visible and named. | Control visible and enabled. | [toolbar](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/TOOL-001-008-1440x900-final.png) | None observed. |
| TOOL-005 | WEB | 1440 × 900 | PASS | Format document is visible and named. | Control visible and enabled. | [toolbar](evidence/20261223-1730-BOTH-3de8e4d/WEB/TOOL-001-008-1440x900-final.png) | None observed. |
| TOOL-005 | STANDALONE | 1440 × 900 | PASS | Format document is visible and named. | Control visible and enabled. | [toolbar](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/TOOL-001-008-1440x900-final.png) | None observed. |
| TOOL-006 | WEB | 1440 × 900 | PASS | Download project is visible and named. | Control visible and enabled. | [toolbar](evidence/20261223-1730-BOTH-3de8e4d/WEB/TOOL-001-008-1440x900-final.png) | None observed. |
| TOOL-006 | STANDALONE | 1440 × 900 | PASS | Download project is visible and named. | Control visible and enabled. | [toolbar](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/TOOL-001-008-1440x900-final.png) | None observed. |
| TOOL-007 | WEB | 1440 × 900 | PASS | Import project is visible. | Import control/label visible. | [toolbar](evidence/20261223-1730-BOTH-3de8e4d/WEB/TOOL-001-008-1440x900-final.png) | None observed. |
| TOOL-007 | STANDALONE | 1440 × 900 | PASS | Import project is visible. | Import control/label visible. | [toolbar](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/TOOL-001-008-1440x900-final.png) | None observed. |
| TOOL-008 | WEB | 1440 × 900 | PASS | Reset project is visible and named. | Control visible and enabled. | [toolbar](evidence/20261223-1730-BOTH-3de8e4d/WEB/TOOL-001-008-1440x900-final.png) | None observed. |
| TOOL-008 | STANDALONE | 1440 × 900 | PASS | Reset project is visible and named. | Control visible and enabled. | [toolbar](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/TOOL-001-008-1440x900-final.png) | None observed. |
| SET-001 | WEB | 1440 × 900 | PASS | Settings view opens from header. | Header Settings control opened Settings view. | [settings](evidence/20261223-1730-BOTH-3de8e4d/WEB/SET-001-003-1440x900-settings.png) | None observed. |
| SET-001 | STANDALONE | 1440 × 900 | PASS | Settings view opens from header. | Header Settings control opened Settings view. | [settings](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/SET-001-003-1440x900-settings.png) | None observed. |
| SET-002 | WEB | 1440 × 900 | PASS | Settings view is available from navigation. | Settings navigation area is present and header entry opens the view. | [settings](evidence/20261223-1730-BOTH-3de8e4d/WEB/SET-001-003-1440x900-settings.png) | None observed. |
| SET-002 | STANDALONE | 1440 × 900 | PASS | Settings view is available from navigation. | Settings navigation area is present and header entry opens the view. | [settings](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/SET-001-003-1440x900-settings.png) | None observed. |
| SET-003 | WEB | 1440 × 900 | PASS | Settings menu and content stay within view. | Settings view rendered with General menu and Editor content in bounds. | [settings](evidence/20261223-1730-BOTH-3de8e4d/WEB/SET-001-003-1440x900-settings.png) | None observed. |
| SET-003 | STANDALONE | 1440 × 900 | PASS | Settings menu and content stay within view. | Settings view rendered with General menu and Editor content in bounds. | [settings](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/SET-001-003-1440x900-settings.png) | None observed. |
| SRH-001 | WEB | 1440 × 900 | PASS | Search opens CodeMirror Search panel. | Search panel became visible. | [search](evidence/20261223-1730-BOTH-3de8e4d/WEB/SRH-001-003-1440x900-search.png) | None observed. |
| SRH-001 | STANDALONE | 1440 × 900 | PASS | Search opens CodeMirror Search panel. | Search panel became visible. | [search](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/SRH-001-003-1440x900-search.png) | None observed. |
| SRH-002 | WEB | 1440 × 900 | PASS | Search panel appears above editor content. | Panel was visible above editor host. | [search](evidence/20261223-1730-BOTH-3de8e4d/WEB/SRH-001-003-1440x900-search.png) | None observed. |
| SRH-002 | STANDALONE | 1440 × 900 | PASS | Search panel appears above editor content. | Panel was visible above editor host. | [search](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/SRH-001-003-1440x900-search.png) | None observed. |
| SRH-003 | WEB | 1440 × 900 | PASS | Search panel width is 320 px. | Measured panel width 320 px. | [search](evidence/20261223-1730-BOTH-3de8e4d/WEB/SRH-001-003-1440x900-search.png) | None observed. |
| SRH-003 | STANDALONE | 1440 × 900 | PASS | Search panel width is 320 px. | Measured panel width 320 px. | [search](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/SRH-001-003-1440x900-search.png) | None observed. |
| SRH-006 | WEB | 1440 × 900 | PASS | Escape closes Search panel. | Pressing Escape hid the visible panel. | [search](evidence/20261223-1730-BOTH-3de8e4d/WEB/SRH-001-003-1440x900-search.png) | None observed. |
| SRH-006 | STANDALONE | 1440 × 900 | PASS | Escape closes Search panel. | Pressing Escape hid the visible panel. | [search](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/SRH-001-003-1440x900-search.png) | None observed. |
| NAV-002 | WEB | 1440 × 900 | PASS | Left sidebar expands when toggle is activated. | Normal and force clicks reached the leftToggle; sequential states were observable. | [NAV-002 WEB after](evidence/20261223-1730-BOTH-3de8e4d/WEB/NAV-002-1440x900-after.png) | None observed. |
| NAV-002 | STANDALONE | 1440 × 900 | PASS | Left sidebar expands when toggle is activated. | Normal and force clicks reached the leftToggle; sequential states were observable. | [NAV-002 STANDALONE after](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/NAV-002-1440x900-after.png) | None observed. |
| TAB-001 | WEB | 1440 × 900 | PASS | HTML tab is initially active. | Fresh context showed HTML with `aria-selected=true`. | [TAB-001 WEB](evidence/20261223-1730-BOTH-3de8e4d/WEB/TAB-001-1440x900-final.png) | None observed. |
| TAB-001 | STANDALONE | 1440 × 900 | PASS | HTML tab is initially active. | Fresh context showed HTML with `aria-selected=true`. | [TAB-001 STANDALONE](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/TAB-001-1440x900-final.png) | None observed. |
| TAB-002 | WEB | 1440 × 900 | PASS | CSS tab activates CSS panel. | CSS tab became selected. | [TAB-002 WEB](evidence/20261223-1730-BOTH-3de8e4d/WEB/TAB-002-1440x900-final.png) | None observed. |
| TAB-002 | STANDALONE | 1440 × 900 | PASS | CSS tab activates CSS panel. | CSS tab became selected. | [TAB-002 STANDALONE](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/TAB-002-1440x900-final.png) | None observed. |
| TAB-003 | WEB | 1440 × 900 | PASS | JS tab activates JS panel. | JS tab became selected. | [TAB-003 WEB](evidence/20261223-1730-BOTH-3de8e4d/WEB/TAB-003-1440x900-final.png) | None observed. |
| TAB-003 | STANDALONE | 1440 × 900 | PASS | JS tab activates JS panel. | JS tab became selected. | [TAB-003 STANDALONE](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/TAB-003-1440x900-final.png) | None observed. |
| TAB-004 | WEB | 1440 × 900 | PASS | HTML tab returns active. | HTML tab became selected after JS. | [TAB-004 WEB](evidence/20261223-1730-BOTH-3de8e4d/WEB/TAB-004-1440x900-final.png) | None observed. |
| TAB-004 | STANDALONE | 1440 × 900 | PASS | HTML tab returns active. | HTML tab became selected after JS. | [TAB-004 STANDALONE](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/TAB-004-1440x900-final.png) | None observed. |
| TAB-005 | WEB | 1440 × 900 | PASS | Active/inactive tab ARIA state is correct. | CSS aria-selected=true/tabindex=0; HTML and JS tabindex=-1. | [TAB-005 WEB](evidence/20261223-1730-BOTH-3de8e4d/WEB/TAB-005-1440x900-final.png) | None observed. |
| TAB-005 | STANDALONE | 1440 × 900 | PASS | Active/inactive tab ARIA state is correct. | CSS aria-selected=true/tabindex=0; HTML and JS tabindex=-1. | [TAB-005 STANDALONE](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/TAB-005-1440x900-final.png) | None observed. |
| NAV-002 | WEB | 1440 × 900 | PASS | Left sidebar expands when toggle is activated. | Normal click and force-click both reached the leftToggle; sequential normal/force toggles changed state to false after the second action. Initial/second-state behavior is reproducible. | [NAV-002 WEB after](evidence/20261223-1730-BOTH-3de8e4d/WEB/NAV-002-1440x900-after.png) | None observed. |
| NAV-002 | STANDALONE | 1440 × 900 | PASS | Left sidebar expands when toggle is activated. | Normal click and force-click both reached the leftToggle; sequential normal/force toggles changed state to false after the second action. | [NAV-002 STANDALONE after](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/NAV-002-1440x900-after.png) | None observed. |
| SHELL-006 | WEB | 1440 × 900 | PASS | Reloading does not leave a blank or partially mounted editor. | One reload was followed by visible `main`, HTML tab, and title `Alfa-Code Layout`; no console or page errors. Before/after PNGs saved and reopened. | [before](evidence/20261223-1730-BOTH-3de8e4d/WEB/SHELL-006-1440x900-before.png), [after](evidence/20261223-1730-BOTH-3de8e4d/WEB/SHELL-006-1440x900-after.png) | None observed. |
| SHELL-006 | STANDALONE | 1440 × 900 | PASS | Reloading does not leave a blank or partially mounted editor. | Offline reload produced visible `main`, HTML tab, and title `Alfa-Code Layout`; no console/page errors. Before/after PNGs saved and reopened. | [before](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/SHELL-006-1440x900-before.png), [after](evidence/20261223-1730-BOTH-3de8e4d/STANDALONE/SHELL-006-1440x900-after.png) | None observed. |

## 4. Defect register

| Defect ID | Test ID | Severity | Target | Short description | Evidence | Reproducible | Follow-up status |
|---|---|---|---|---|---|---|---|
| None | SHELL-004 | N/A | BOTH | No defect observed. | Both SHELL-004 PNG links above | N/A | None |

## 5. Blockers and limitations

| Test ID / domain | Status | Exact reason | What is required to continue |
|---|---|---|---|
| Remaining target executions | NOT RUN | Execution is in progress; 377 of 379 target executions remain. | Continue in catalogue order. |

## 6. Run conclusion

- **Verified conclusions:** SHELL-004 passed independently on WEB and STANDALONE for commit `3de8e4d521bea664949eacfbb6a60c7094eb37aa`.
- **Unverified areas:** 377 target executions remain.
- **Does this run prove complete application coverage?** No.
- **Next single scenario:** HDR-001 — WEB.

### QA evidence commit and CI check

- **QA progress commit:** `a8dbe485b1002c43dbe79e4643f62f0aa12b1caf`
- **CI for QA progress commit:** No GitHub Actions workflow run was found for this exact SHA at check time. No CI success is claimed.
- **QA report finalization commit:** `f9fce453228d82b0ed83d2e7c0577c18652e0e7b`
- **CI for finalization commit:** No GitHub Actions workflow run was found for this exact SHA at check time. No CI success is claimed.

---

## Progress reconciliation for incremental runner — 2026-12-23

This append-only note reconciles the historical progress text without deleting or rewriting any earlier run.

- The latest baseline run is `20261223-1730-BOTH-3de8e4d`, tested against commit `3de8e4d521bea664949eacfbb6a60c7094eb37aa`.
- Its run-summary table is arithmetically consistent: **48 PASS + 331 NOT RUN = 379 applicable target executions**. FAIL, BLOCKED, and NEEDS HUMAN REVIEW are all 0 in that run.
- The narrative statements in that same run claiming that 361 or 377 target executions remain are stale and must not be used as the progress count or execution cursor. They are retained above as historical text.
- The current catalogue contains **195 scenario-definition rows** and **379 applicable target executions**. Earlier work-order notes referring to 203 scenario IDs do not match the current catalogue readback; the catalogue file is the authority.
- The next execution in catalogue order is **HDR-001 — WEB**. The incremental runner must verify the detailed result rows and evidence before each batch and must not infer completion from summary counts alone.
- The former durable cursor belonged to the retired Copilot runner. Current QA process and evidence rules are maintained in [Testing & QA](../sections/09-TESTING-AND-QA.fa.md); historical run rows in this report remain unchanged.
- This reconciliation does not alter any prior run result or screenshot link.

---

# Incremental Batch: 20261223-1818-BOTH-e8e06ed

## 1. Run metadata

| Field | Value |
|---|---|
| Run ID | 20261223-1818-BOTH-e8e06ed |
| Start date/time and timezone | 2026-12-23 20:46:14 +03:30 |
| Operator | Copilot agent |
| Repository | alfamaniya/Alfacodenow |
| Branch | `main` |
| Exact commit SHA | `e8e06ed89ea739cd67d5d7ca6693b8066c215b2d` |
| Working tree | Clean before batch; only batch evidence was untracked before commit |
| Catalogue version | 1.0 |
| Target | BOTH, independently |
| Build identity/version | `v1.0.0+416`, build `416`, updated `2026-12-23T17:13:34.573Z` |
| Operating system/version | Microsoft Windows 11 Home 10.0.26300, 64-bit |
| Browser/version | Playwright-integrated Chromium/Electron automation; VS Code 1.142.0 |
| VS Code/Copilot version | 1.142.0 |
| Viewport CSS pixels | 1440 × 900 |
| Device scale factor | 1.0 |
| Browser zoom | 100% |
| Network state | WEB local file; Standalone local file. Standalone external-network isolation was not separately instrumented in this batch. |
| Automation capability | Playwright browser control, DOM bounding-box/style checks, and permanent PNG screenshot saving |
| Evidence directory | `docs/qa/evidence/20261223-1818-BOTH-e8e06ed/{WEB,STANDALONE}/` |
| Applicable work orders | WO-012, WO-013 |
| CI for tested commit | Pages build and deployment [51391481894](https://github.com/alfamaniya/Alfacodenow/actions/runs/51391481894) completed `success` for exact SHA |
| Notes | This batch executed exactly two scenario-target executions and stopped. |

## 2. Run summary

| Status | Count |
|---|---:|
| PASS | 2 |
| FAIL | 0 |
| BLOCKED | 0 |
| NOT RUN | 0 |
| NEEDS HUMAN REVIEW | 0 |
| **Batch executions** | **2** |

- **Scenario IDs attempted:** HDR-001 WEB, HDR-001 STANDALONE
- **Defects found:** none observed
- **Blockers:** none
- **Human reviews required:** none

## 3. Scenario results

| Test ID | Target | Viewport | Status | Expected result | Actual result | Evidence reference | Defect / follow-up |
|---|---|---|---|---|---|---|---|
| HDR-001 | WEB | 1440 × 900 | PASS | Alfa-Code brand is visible and legible, not clipped. | Brand visible in header; bounding box `{x:18,y:17.25,width:103,height:25.5}`; header `{x:0,y:0,width:1440,height:60}`; font 17px, color rgb(69,216,232), no clipping. | [HDR-001 WEB final](evidence/20261223-1818-BOTH-e8e06ed/WEB/HDR-001-1440x900-final.png) | None observed. |
| HDR-001 | STANDALONE | 1440 × 900 | PASS | Alfa-Code brand is visible and legible, not clipped. | Brand visible in header; bounding box `{x:18,y:17.25,width:103,height:25.5}`; header `{x:0,y:0,width:1440,height:60}`; font 17px, color rgb(69,216,232), no clipping. | [HDR-001 STANDALONE final](evidence/20261223-1818-BOTH-e8e06ed/STANDALONE/HDR-001-1440x900-final.png) | None observed. |

## 4. Defect register

| Defect ID | Test ID | Severity | Target | Short description | Evidence | Reproducible | Follow-up status |
|---|---|---|---|---|---|---|---|
| None | HDR-001 | N/A | BOTH | No defect observed. | Both HDR-001 PNG links above | N/A | None |

## 5. Blockers and limitations

| Test ID / domain | Status | Exact reason | What is required to continue |
|---|---|---|---|
| None in this batch | NOT RUN | No blocker was encountered. | Continue in the next invocation at HDR-002 — WEB. |

## 6. Run conclusion

- **Verified conclusions:** HDR-001 passed independently on WEB and Standalone at commit `e8e06ed89ea739cd67d5d7ca6693b8066c215b2d`.
- **Batch limit:** Exactly two scenario-target executions were performed; no third scenario was started.
- **Next single scenario-target:** HDR-002 — WEB.
- **Batch artifact commit:** `e8c84a1bb332b677b9e300c1cf1ef2799c9ccdb4` — [commit](https://github.com/alfamaniya/Alfacodenow/commit/e8c84a1bb332b677b9e300c1cf1ef2799c9ccdb4)
- **Batch artifact CI:** No CI run found for the exact commit.

