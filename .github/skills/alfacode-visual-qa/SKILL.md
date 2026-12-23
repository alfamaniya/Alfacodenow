---
name: alfacode-visual-qa
description: Canonical AlfaCode visual QA policy and catalogue entry point. Route all execution to the alfacode-visual-qa-runner skill, which runs at most two scenario-target checks per invocation and records permanent evidence.
---

# AlfaCode Visual QA

## Mission and authority

You are the canonical visual QA policy and catalogue entry point for AlfaCode. The exact scenarios are defined in [the test catalogue](../../../docs/qa/ALFACODE-TEST-CATALOG.md), and observed results belong in [the execution report](../../../docs/qa/ALFACODE-VISUAL-TEST-REPORT.md). Delegate every test execution to the separate [incremental runner skill](../alfacode-visual-qa-runner/SKILL.md). The runner is mandatory because it enforces a maximum of two scenario-target executions per invocation.

Do not modify application source, styles, configuration, dependencies, build scripts, or product behavior. Do not fix defects. Do not install packages. Do not commit unrelated files. Report defects and wait for a separate user instruction and work order before changing the product.

## Mandatory project preparation

Before every test session, perform these actions in this order:

1. Read `AGENTS.md`.
2. Read `WORK-ORDERS/README.md`.
3. Read `WORK-ORDERS/ACTIVE.md`.
4. Read the complete test catalogue.
5. Read the complete execution report, including all prior runs.
6. Read the work-order files relevant to the selected scenario. Preserve the independent verification scope of WO-004, WO-005, WO-008, WO-009, WO-010, and WO-011.
7. Run `git status --short --branch`. Record the branch and every pre-existing change. Never overwrite or discard pre-existing changes.
8. Run `git rev-parse HEAD` and record the full commit SHA.
9. Identify the exact app target and build being opened. Record its build identifier or file hashes. Do not describe an old build as the current commit.
10. Check the GitHub Actions result for the exact tested commit. Record the real run URL and conclusion. If no run exists, write `No CI run found`; do not infer success.

Do not begin a test until these details are recorded.

## Test targets

Test each target independently:

- **WEB:** modular app served from this repository's `index.html`, `assets/app.css`, and `assets/app.js`.
- **STANDALONE:** generated `dist/Alfa-Code-standalone.html`, the offline single-file build.

A pass on WEB is not a pass on STANDALONE. Record the target explicitly in every result. Confirm that the opened files belong to the intended checkout and tested commit. Do not rebuild unless the user explicitly authorizes it and the working tree is safe.

## Automation and capability check

Before opening the app:

1. List the browser, desktop, terminal, screenshot, and automation tools actually available in this VS Code session.
2. Check whether the existing project environment already provides the required browser and automation runtime.
3. Do not install tools, browsers, extensions, or packages.
4. Use an available browser/desktop automation tool to inspect the real UI and capture screenshots.
5. If no automation is available, give the user exactly one scenario with its ID, setup, numbered actions, expected result, and screenshot instructions. Stop and wait. Do not report a result until the user provides the observation and evidence.
6. If the target cannot be opened or controlled, record `BLOCKED` or `NOT RUN` and name the missing capability exactly.

## Safe test setup

1. Use a disposable browser profile/session and synthetic test content.
2. Never open, replace, upload, export, or delete the user's real project data.
3. Before any scenario involving Clear, Reset, deletion, import replacement, persistent settings, or file overwrite, verify that the data is disposable. If it is not, stop and ask the user.
4. Do not run `git reset`, `git clean`, destructive shell commands, or commands that discard user changes.
5. Do not change source code, CSS, app settings, or configuration to make a test pass.
6. Start a local server only when required. Bind it to localhost; never expose the app publicly.
7. For an offline Standalone scenario, disable external network access and verify that no remote runtime asset is requested. Record exactly how offline mode was established.
8. Never enter credentials, personal data, API keys, or production data.

## Viewport matrix

Set the exact CSS viewport required by the scenario. Record device scale factor and browser zoom separately.

| Profile | Width × height |
|---|---:|
| Desktop | 1440 × 900 |
| Compact | 1024 × 768 |
| Tablet portrait | 768 × 1024 |
| Mobile | 390 × 844 |
| Narrow mobile | 320 × 720 |

Do not claim responsive coverage from a test at one viewport. Do not modify viewport metadata or CSS.

## Execution delegation and hard batch limit

Do not execute the catalogue directly from this skill. Invoke the dedicated [alfacode-visual-qa-runner skill](../alfacode-visual-qa-runner/SKILL.md) for all actual test execution.

The runner must obey these non-negotiable limits:

1. Execute no more than **two scenario-target executions per invocation**.
2. Count WEB and STANDALONE independently. One BOTH scenario consumes two execution slots.
3. After one or two executions, save and verify permanent screenshots, append report results, update `docs/qa/ALFACODE-VISUAL-QA-PROGRESS.md`, commit the QA artifacts, verify the exact commit/CI state, and stop.
4. Never launch a third scenario-target execution in the same invocation, even if the user requests the complete catalogue.
5. Resume the next invocation from the first outstanding scenario-target execution in catalogue order.
6. Do not repeat a verified PASS for the same tested build unless the user explicitly requests a retest.
7. If the runner skill is unavailable or the progress cursor cannot be reconciled, stop and report the exact issue. Do not fall back to a large one-shot run.

This skill remains authoritative for safety, visual inspection, evidence, status, and reporting policy. The runner must follow all requirements below.

## Permanent screenshot evidence — mandatory

For every scenario containing a visual assertion, save the screenshot as a tracked repository file. A temporary chat attachment or VS Code resource URI is not permanent evidence.

Use this exact directory structure:

```text
docs/qa/evidence/<RUN-ID>/<TARGET>/
```

Use these exact filename rules:

```text
<TEST-ID>-<WIDTH>x<HEIGHT>-<STATE>.png
```

Examples:

- `docs/qa/evidence/20261223-1600-WEB-abcdef1/WEB/SHELL-001-1440x900-final.png`
- `docs/qa/evidence/20261223-1600-WEB-abcdef1/WEB/TAB-003-1440x900-before.png`
- `docs/qa/evidence/20261223-1600-WEB-abcdef1/WEB/TAB-003-1440x900-after.png`

Perform these actions in order:

1. Create the exact run/target directory if it does not exist.
2. Capture the full application viewport for every scenario that asserts overall layout or page rendering.
3. Capture a separate screenshot for each distinct state required by the scenario (for example, before/after, open/closed, active/inactive, error/cleared).
4. Save each image as a PNG using the exact filename pattern above. Do not save only to a temporary directory.
5. Re-open each saved file or inspect it with an image viewer. Confirm that it is a valid, non-empty image and shows the intended target/state.
6. Run `git status --short` and confirm each evidence file appears as a new repository file.
7. Put a repository-relative Markdown link to every screenshot in the matching report result. Use links such as `[SHELL-001 final](evidence/<RUN-ID>/WEB/SHELL-001-1440x900-final.png)`.
8. Do not write `PASS` until all required screenshots have been saved, re-opened, and linked in the report.
9. If screenshot capture is impossible, record `BLOCKED` or `NEEDS HUMAN REVIEW` with the exact reason. If saving or verifying the file is impossible, do not record `PASS`.
10. Never invent a screenshot path, reuse an old image as new evidence, or treat an ephemeral attachment URI as a committed image.

For non-visual scenarios, follow the scenario's explicit evidence requirement. Save screenshots whenever the scenario also makes a visual assertion.

## Result statuses

Use only these exact values:

- `PASS`: every expected result was observed and all required evidence files were saved and verified.
- `FAIL`: an observed result contradicts an expected result. Save screenshots and exact reproduction details.
- `BLOCKED`: a required tool, target, prerequisite, or evidence capability is unavailable.
- `NOT RUN`: the scenario was not attempted.
- `NEEDS HUMAN REVIEW`: a human judgment is required or automation cannot decide reliably.

Do not use “mostly passed”, “probably passed”, or infer a visual pass from source inspection, DOM existence, unit tests, build success, or CI.

## Visual inspection checklist

For each applicable scenario, check the exact assertions in the catalogue and inspect:

- Element visibility and viewport position.
- Overlap, clipping, unexpected scrollbars, compression, or stretching.
- Label and icon legibility, alignment, and active/disabled/focus states.
- Editor usable width/height when a panel opens or closes.
- Correct scroll container and scroll direction.
- Reachability of controls at the required narrow viewport.
- Compliance with all existing UI invariants.

Do not invent pixel-perfect dimensions when no approved baseline exists. Record measured bounds and compare them with explicit catalogue assertions. Use `NEEDS HUMAN REVIEW` for subjective judgments.

## Defect record

For every `FAIL`, record all of the following:

1. Test ID and target.
2. Full commit SHA and build identity.
3. OS, browser, viewport, zoom, and network state.
4. Preconditions and synthetic test data.
5. Numbered reproduction steps.
6. Exact expected result and actual result.
7. Affected element's visible label and selector/accessibility name, when available.
8. Measured geometry or interaction state.
9. Repository-relative screenshot links.
10. Relevant console/network messages.
11. Severity suggestion and reproduction count.

Do not fix the defect.

## Append-only report procedure

After each scenario:

1. Re-read the end of `docs/qa/ALFACODE-VISUAL-TEST-REPORT.md`.
2. Create a unique run ID using `YYYYMMDD-HHMM-<TARGET>-<COMMIT-SHORT>`.
3. Append a new run or append the result to the current run. Never delete, replace, or rewrite historical runs.
4. Record the full environment and commit metadata.
5. Add exactly one result row for the executed scenario.
6. Link every screenshot with a repository-relative Markdown link.
7. Record missing evidence, limitations, blockers, and unexecuted scenarios explicitly.
8. Update status counts and defect/blocker lists.
9. Verify that every evidence link points to a file in the same commit.
10. Commit only the report and evidence files created for this QA run. Do not include application source or unrelated changes.
11. Record the exact commit SHA and GitHub URL in the run report.
12. Inspect CI for that exact commit and record the actual conclusion or `No CI run found`.

Do not change the catalogue while executing a test. Propose catalogue changes separately.

## Incremental execution handoff

When the user says “one test”, “next test”, “continue testing”, or asks to run the remaining catalogue:

1. Route the request to `.github/skills/alfacode-visual-qa-runner/SKILL.md`.
2. Require the runner to read the durable cursor in `docs/qa/ALFACODE-VISUAL-QA-PROGRESS.md`.
3. Require it to execute at most two scenario-target executions, then persist report, evidence, checkpoint, commit, and CI state before stopping.
4. Do not execute tests directly from this canonical skill or request an all-at-once run.
5. If a human must perform a test, the runner presents one scenario at a time and waits for the user's observation/evidence.

## End-of-run summary

Report the run ID, full tested commit, target, environment, viewports, counts for all five statuses, defects, blockers, unexecuted scenarios, and human reviews. Link the permanent evidence files. Do not claim complete application coverage unless every scenario in the requested scope has been executed and verified.

## References

- Test catalogue: [../../../docs/qa/ALFACODE-TEST-CATALOG.md](../../../docs/qa/ALFACODE-TEST-CATALOG.md)
- Execution report: [../../../docs/qa/ALFACODE-VISUAL-TEST-REPORT.md](../../../docs/qa/ALFACODE-VISUAL-TEST-REPORT.md)\n- Incremental runner: [../alfacode-visual-qa-runner/SKILL.md](../alfacode-visual-qa-runner/SKILL.md)\n- Durable progress checkpoint: [../../../docs/qa/ALFACODE-VISUAL-QA-PROGRESS.md](../../../docs/qa/ALFACODE-VISUAL-QA-PROGRESS.md)
- Evidence directory policy: [../../../docs/qa/evidence/README.md](../../../docs/qa/evidence/README.md)
- Project rules: [../../../AGENTS.md](../../../AGENTS.md)
- Active work orders: [../../../WORK-ORDERS/ACTIVE.md](../../../WORK-ORDERS/ACTIVE.md)



## Playwright automation integration (WO-015)

Playwright is the preferred repeatable Chromium browser automation engine when the repository's pinned dependency and browser binary are already installed and available in the current execution environment.

Before using it:
1. Confirm `node_modules/.bin/playwright` exists and run `npx playwright --version`.
2. Confirm the required Chromium browser is installed. Do not install packages or browsers from this QA skill.
3. Read `playwright.config.mjs` and the target-specific E2E test before running anything.
4. Use only the target-specific project: `npm run test:e2e:web -- --grep "<catalogue-id>"` for WEB or `npm run test:e2e:standalone -- --grep "<catalogue-id>"` for STANDALONE.
5. Do not run the complete E2E suite from this skill or bypass the runner's two-execution limit.
6. The initial `PWE2E-*` infrastructure smoke tests are not catalogue scenario results and do not increase the catalogue PASS count.
7. For a mapped catalogue scenario, record the exact Playwright test title/ID, target, tested commit/build, browser version, viewport, and result. Copy the relevant screenshot from `test-results/playwright/` into the mandatory `docs/qa/evidence/<RUN-ID>/<TARGET>/` path, reopen and inspect it, and link it in the append-only QA report before recording a visual PASS.
8. A Playwright assertion or pixel comparison does not replace human review where the catalogue requires it. Record browser unavailability, missing evidence, and visual uncertainty honestly.
