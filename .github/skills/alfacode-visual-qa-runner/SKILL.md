---
name: alfacode-visual-qa-runner
description: Execute the remaining AlfaCode visual QA catalogue in tiny resumable batches of at most two scenario-target executions, saving permanent screenshots, report rows, and a durable progress checkpoint after every batch.
---

# AlfaCode Incremental Visual QA Runner

## Mission

Execute the unfinished scenarios in `docs/qa/ALFACODE-TEST-CATALOG.md` using the canonical rules in `.github/skills/alfacode-visual-qa/SKILL.md`.

This skill is the execution engine. The original `alfacode-visual-qa` skill remains the canonical QA policy and catalogue entry point. Do not delete, rename, replace, or bypass it.

Do not modify application source, styles, dependencies, build scripts, configuration, or product behavior. Do not repair defects. Do not install packages or tools. Report defects and wait for a separate work order before changing AlfaCode.

## Absolute batch limit

**Execute no more than TWO scenario-target executions in one invocation.**

A scenario-target execution means one exact test ID against one exact target:

- `HDR-001 + WEB` = one execution.
- `HDR-001 + STANDALONE` = one separate execution.
- `HDR-001 + WEB` and `HDR-001 + STANDALONE` = two executions.
- One scenario marked `BOTH` in the catalogue therefore consumes two execution slots.

Apply these rules without exception:

1. Set the batch budget to 2 before starting.
2. Decrement the budget after each scenario-target execution, regardless of PASS, FAIL, BLOCKED, or NEEDS HUMAN REVIEW.
3. Never start a third scenario-target execution in the same invocation.
4. After the first or second execution, save screenshots, append the report result, update the progress checkpoint, and commit the QA artifacts.
5. Verify the commit and exact-commit CI state, then stop. Do not automatically launch another batch, loop over the catalogue, or continue in the background.
6. If no suitable browser/automation capability exists, perform no more than one human handoff scenario and stop. Do not consume time attempting unrelated tests.
7. If a required prerequisite or evidence capability is unavailable, record the exact blocker and stop that execution. Do not replace it with an easier scenario.

The batch limit applies even when the user says “run all tests”, “continue everything”, or similar. Complete the catalogue across repeated invocations, not in one long operation.

## Mandatory preparation

Before every invocation, perform these steps in order:

1. Read `AGENTS.md`.
2. Read `WORK-ORDERS/README.md` and `WORK-ORDERS/ACTIVE.md`.
3. Read `WORK-ORDERS/2026/12/WO-012.md` and `WORK-ORDERS/2026/12/WO-013.md`.
4. Read the complete catalogue: `docs/qa/ALFACODE-TEST-CATALOG.md`.
5. Read the complete report: `docs/qa/ALFACODE-VISUAL-TEST-REPORT.md`.
6. Read the progress checkpoint: `docs/qa/ALFACODE-VISUAL-QA-PROGRESS.md`.
7. Read `.github/skills/alfacode-visual-qa/SKILL.md` and `docs/qa/evidence/README.md`.
8. Run `git status --short --branch`. Record pre-existing changes and do not overwrite or discard them.
9. Run `git rev-parse HEAD`. Record the full SHA.
10. Identify the exact Web or Standalone build and its build identifier/hash.
11. Check GitHub Actions for the exact tested commit. Record the real result or `No CI run found`.
12. Do not start testing until the environment and checkpoint have been reconciled.

If the checkpoint, report, and catalogue disagree, do not guess. Compare the actual scenario-target result rows and evidence links, append a reconciliation note, and record any unresolved ambiguity as `NEEDS HUMAN REVIEW`. Never delete or rewrite a historical run.

## Determine the next execution

Use the catalogue's listed order. Expand every `BOTH` scenario into two independent executions in this order: WEB first, then STANDALONE.

Determine each scenario-target state from the durable report rows and verified evidence:

- A verified PASS for the exact tested build/commit is complete and must not be repeated unless the user explicitly requests a retest.
- A PASS from an older build is not automatically proof for a newer build. Compare the tested build/commit and record whether the earlier result is reusable. If product code/build identity changed in a way that could affect the scenario, mark it as needing retest instead of silently skipping it.
- FAIL remains outstanding until a new authorized test run verifies the behavior. Do not fix the product.
- BLOCKED remains outstanding until its stated blocker is resolved.
- NEEDS HUMAN REVIEW remains outstanding until the required human judgment is recorded.
- NOT RUN remains outstanding.
- Missing report rows remain outstanding.
- Never interpret a NOT RUN count from an old run as the current cursor. Use individual scenario-target rows and the latest durable checkpoint.

Select the earliest outstanding scenario-target execution in catalogue order. The checkpoint is a cursor, not permission to skip an earlier outstanding item. If the checkpoint points past an earlier unfinished item, correct it and record why.

## Execute the batch

For each available budget slot:

1. Select exactly one scenario ID and exactly one target.
2. Read the complete scenario definition, including purpose, priority, prerequisites, exact data, numbered steps, expected outcomes, evidence, cleanup, and viewport.
3. Confirm that the tested target is the intended build and that test data is disposable.
4. Follow the canonical skill's safety, viewport, automation, visual inspection, screenshot, and reporting requirements.
5. Execute only the selected scenario. Do not combine another scenario ID into its actions.
6. Observe the actual UI. Source inspection, DOM presence, unit tests, build success, or CI alone cannot establish a visual PASS.
7. Save all required PNG evidence under `docs/qa/evidence/<RUN-ID>/<TARGET>/`.
8. Use the exact filename pattern `<TEST-ID>-<WIDTH>x<HEIGHT>-<STATE>.png`.
9. Reopen every saved image and verify that it is valid and shows the intended target/state.
10. Record the exact result using only `PASS`, `FAIL`, `BLOCKED`, `NOT RUN`, or `NEEDS HUMAN REVIEW`.
11. A visual PASS is forbidden unless all required permanent screenshots are saved, reopened, linked in the report, and included in the commit.
12. Do not execute another scenario-target until this execution's result and evidence are safely recorded.

## Report and checkpoint updates

After the batch (one or two executions), update both files:

- `docs/qa/ALFACODE-VISUAL-TEST-REPORT.md`
- `docs/qa/ALFACODE-VISUAL-QA-PROGRESS.md`

### Report

1. Append results to a new run section or the current batch run section. Never delete, overwrite, or silently correct historical rows.
2. Record one row per scenario-target execution.
3. Include tested commit/build, browser, OS, viewport, zoom, network state, automation method, result, observed behavior, and evidence links.
4. Update the current batch summary counts.
5. Record defects and blockers with exact reproduction details.
6. Do not claim complete coverage while any applicable scenario-target remains outstanding.

### Progress checkpoint

Update these fields after every batch:

- Checkpoint updated date/time.
- Run ID.
- Tested full commit SHA and build identity.
- Catalogue version.
- Last executed scenario ID and target.
- Last result.
- Number of executions in this batch (must be 1 or 2).
- Cumulative verified scenario-target PASS count for the applicable baseline.
- Outstanding counts by status, where they can be calculated from the actual rows.
- Exact next scenario ID and target in catalogue order.
- Evidence directory.
- QA artifact commit SHA and URL.
- CI run ID, URL, and conclusion, or `No CI run found`.

If a count cannot be calculated reliably, write `Unknown — reconciliation required`; do not estimate.

## Commit and stop

1. Run `git diff --check`.
2. Verify every report screenshot link resolves to a tracked image in the same commit.
3. Verify that the checkpoint's next scenario is the first outstanding catalogue execution.
4. Commit only the report, checkpoint, and evidence files created for this batch. Never include product source or unrelated files.
5. Record the exact commit SHA and URL.
6. Inspect CI for that exact commit. Do not claim success if no run exists or if the workflow is still running.
7. Read the report and checkpoint back from GitHub and verify their committed contents.
8. Stop immediately after this verification. Do not start the next scenario in this invocation.

## Human handoff

If automation cannot execute the next scenario:

1. Present only the next single scenario with its ID and target.
2. Include its purpose, viewport, prerequisites, synthetic data, numbered actions, exact expected result, and exact screenshot filename.
3. Ask the user to provide the result and evidence.
4. Record the scenario as NOT RUN until evidence and observation are received.
5. Stop. Do not present multiple manual scenarios.

## Completion rule

The visual QA effort is complete only when every applicable scenario-target execution in the catalogue has a verified final status, all visual PASS results have permanent screenshot evidence, all FAIL/BLOCKED/NEEDS HUMAN REVIEW items have been resolved or explicitly dispositioned by the user, and the final report/checkpoint reconcile exactly. A batch commit is not completion.

## References

- Canonical QA skill: `../alfacode-visual-qa/SKILL.md`
- Catalogue: `../../../docs/qa/ALFACODE-TEST-CATALOG.md`
- Report: `../../../docs/qa/ALFACODE-VISUAL-TEST-REPORT.md`
- Progress checkpoint: `../../../docs/qa/ALFACODE-VISUAL-QA-PROGRESS.md`
- Evidence policy: `../../../docs/qa/evidence/README.md`
- Work order: `../../../WORK-ORDERS/2026/12/WO-013.md`



## Playwright execution adapter (WO-015)

Use Playwright as the browser driver for a single catalogue scenario-target only when its dependency and Chromium binary are already installed in the current environment.

- WEB: `npm run test:e2e:web -- --grep "<catalogue-id>"`
- STANDALONE: `npm run test:e2e:standalone -- --grep "<catalogue-id>"`

Execution constraints:
1. Preserve the hard maximum of two scenario-target executions per invocation. Each target-specific Playwright command consumes one slot, including a failed or blocked attempt.
2. Do not use `npm run test:e2e` from the incremental runner; that command executes both initial infrastructure smoke projects and is reserved for the dedicated CI/local infrastructure check.
3. A test may be mapped to a catalogue ID only when its title/tag explicitly identifies that existing ID and its assertions cover the exact catalogue behavior. Do not infer mappings from similar names.
4. The initial `PWE2E-WEB-001` and `PWE2E-STANDALONE-001` smoke tests validate the automation infrastructure only. They are not replacements for catalogue scenario IDs and do not increment catalogue PASS totals.
5. Preserve the canonical permanent evidence contract. Copy relevant Playwright screenshots into `docs/qa/evidence/<RUN-ID>/<TARGET>/`, reopen/inspect them, and link each file from the matching report row. Keep Playwright HTML reports and traces as supplementary diagnostic artifacts, not substitutes for permanent scenario evidence.
6. Preserve the current viewport matrix, WEB/STANDALONE separation, append-only report, progress checkpoint, and human-review statuses.
7. If Playwright or Chromium is unavailable, follow the existing capability fallback. Do not install dependencies or browsers from the runner skill.
