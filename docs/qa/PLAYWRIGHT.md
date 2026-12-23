# AlfaCode Playwright E2E

## Purpose and boundaries

Playwright is AlfaCode's independent Chromium end-to-end test project. It is a development/CI tool only: it is not imported by application source, included in the modular bundle, or embedded in the Standalone HTML.

The same shared suite runs against two independent targets:
- **WEB:** modular application served from the repository build output.
- **STANDALONE:** generated `dist/Alfa-Code-standalone.html`, with browser-context external requests blocked and audited.

Tests use synthetic data and isolated Playwright browser contexts. They do not read or modify real user project data. The Standalone network guard proves that the browser page makes no external requests; it does not disconnect the CI host from the network.

The canonical QA catalogue, append-only execution report, permanent evidence paths, and incremental execution policy remain documented in:
- `docs/qa/ALFACODE-TEST-CATALOG.md`
- `docs/qa/ALFACODE-VISUAL-TEST-REPORT.md`
- `docs/qa/ALFACODE-VISUAL-QA-PROGRESS.md`

The former Copilot Visual QA skills were retired under WO-016 and are intentionally not recreated. Playwright does not depend on Copilot skills. Automated test success alone does not add PASS rows to the manual/visual QA report; a mapped scenario must still meet its catalogue evidence and human-review requirements.

## Install

Requires Node.js 20 or newer and npm.

```bash
npm ci
npx playwright install chromium
```

The browser binary is installed separately from npm dependencies. Do not add browser binaries to the repository.

## Build and run

Build both application targets first:

```bash
node scripts/build.mjs --once
```

Run both Chromium projects:

```bash
npm run test:e2e
```

Run one target:

```bash
npm run test:e2e:web
npm run test:e2e:standalone
```

Run a selected scenario by its stable catalogue or Playwright test ID:

```bash
npm run test:e2e -- --grep "HIS-007"
npm run test:e2e:web -- --grep "SRH-001"
npm run test:e2e:standalone -- --grep "PWE2E-mobile-390x844"
```

## Test architecture and current coverage

- `tests/e2e/support/core-suite.js` — shared workflows, CodeMirror buffer helpers, browser error checks, and Standalone network guard.
- `tests/e2e/web/app.web.spec.js` — registers the shared suite against the modular Web target.
- `tests/e2e/standalone/app.standalone.spec.js` — registers the same suite against the offline Standalone target.
- `playwright.config.mjs` — separate `web-chromium` and `standalone-chromium` projects using Chromium.

The shared suite currently exercises:
- startup and editor availability (`SHELL-001`);
- HTML/CSS/JS tab selection, selected state, and independent buffers (`TAB-001`–`TAB-006`);
- editor-to-source-buffer synchronization (`EDT-002`–`EDT-004`, `EDT-008`);
- normal Undo/Redo and coordinated multi-tab Project Reset Undo/Redo (`HIS-001`, `HIS-002`, `HIS-007`, `HIS-008`);
- CodeMirror Search open, match, and close (`SRH-001`, `SRH-005`, `SRH-007`);
- HTML/CSS Format Document plus JavaScript Format Document with Undo/Redo (`FMT-001`–`FMT-003`, `FMT-005`, `FMT-006`);
- live Preview updates (`PRV-002`);
- theme switching and persistence (`PW-SET-001`);
- independent buffer, active-tab, and Preview persistence after reload (`PST-004`–`PST-006`);
- responsive editor availability at 1440×900, 1280×800, 768×1024, and 390×844, plus Settings controls at 390×844 (`RSP-001`, `RSP-003`, `RSP-004`, `RSP-006`, `RSP-009`, and a Playwright-only 1280×800 profile).

The same assertions run on both targets; no target-inapplicable scenario is silently skipped. The tests are a selected automated subset, not a claim that all 195 catalogue definitions / 379 target executions have been completed. Existing catalogue IDs are referenced only where the assertions match; the custom settings and extra viewport checks use Playwright-specific IDs.

## Targets and local server

`playwright.config.mjs` defines two independent projects:

| Project | URL | Source |
|---|---|---|
| `web-chromium` | `http://127.0.0.1:4173/` | Modular `index.html` and generated assets |
| `standalone-chromium` | `http://127.0.0.1:4173/standalone.html` | `dist/Alfa-Code-standalone.html` |

The test server is `scripts/serve-test.mjs`. It binds only to loopback and serves only the application entry, generated assets, and Standalone artifact. It does not expose the repository filesystem.

## Evidence, screenshots, and visual baselines

Each responsive test writes diagnostic screenshots into its Playwright test output directory. Failure screenshots and traces are retained automatically.

A committed visual-regression baseline is deliberately not considered approved until a human inspects the candidate screenshot and diff. Do not create or update baselines blindly. The intentional baseline workflow is:

1. Run the selected target and viewport at the intended build.
2. Generate candidate snapshots with `npx playwright test --update-snapshots`.
3. Inspect every generated PNG and the source/diff at 100% scale.
4. Commit only reviewed baselines for explicitly approved states.
5. Run the suite again without `--update-snapshots` and confirm the comparisons pass.

No baseline is currently approved in this repository; screenshot assertion rollout remains an explicit verification item. Pixel comparison does not establish usability, accessibility, or correct interaction.

For catalogue-mapped visual scenarios, save verified PNG evidence under:
`docs/qa/evidence/<RUN-ID>/<TARGET>/<TEST-ID>-<WIDTH>x<HEIGHT>-<STATE>.png`.
Reopen the saved image and link it from a new append-only QA report run before recording PASS. Preserve the maximum two scenario-target executions per invocation when continuing the historical incremental visual QA checkpoint.

## Output and failure diagnosis

- HTML report: `playwright-report/`
- Screenshots, traces, and test output: `test-results/playwright/`
- On failure, the configuration captures screenshots and retains Playwright traces.
- Open a trace locally with:

```bash
npx playwright show-trace test-results/playwright/<trace-file>.zip
```

The GitHub Actions workflow uploads reports, screenshots, and traces as the `playwright-e2e-<run-number>` artifact for 14 days.

## CI

`.github/workflows/playwright.yml` runs on relevant source, test, dependency, and Playwright configuration changes, as well as manual workflow dispatch. It:
1. installs pinned dependencies with `npm ci`;
2. builds modular Web and offline Standalone outputs;
3. installs Chromium and its Ubuntu dependencies;
4. runs both target projects and the shared feature/viewport suite;
5. uploads reports, screenshots, and traces even when tests fail.

A failing Playwright test fails the workflow. Documentation-only changes do not trigger this browser workflow.

## Troubleshooting

- **`npm ci` fails:** confirm `package.json` and `package-lock.json` are committed together; do not bypass the lockfile.
- **Playwright cannot find the executable:** verify the lockfile contains the Playwright CLI `bin` metadata and reinstall with `npm ci`.
- **Chromium is missing:** run `npx playwright install chromium`.
- **Port 4173 is occupied:** stop the existing local test server or set a different `PORT` and matching `baseURL` in the config.
- **Standalone reports external requests:** inspect the recorded request URLs; do not whitelist an external runtime dependency without checking the offline requirement.
- **Responsive test fails:** inspect its viewport screenshot and measured document width. Do not change application layout merely to silence a test without a separately authorized product change.
- **Visual difference:** inspect the screenshot, trace, and current build first. Do not update a baseline simply to silence a failure.


## Latest verified execution

- Playwright E2E run [#9](https://github.com/alfamaniya/Alfacodenow/actions/runs/51415089429), source commit [252feb313f7efc87981d8190742f630860be1800](https://github.com/alfamaniya/Alfacodenow/commit/252feb313f7efc87981d8190742f630860be1800): **32 passed, 0 failed** — 16 shared scenarios on Web Chromium and 16 on Standalone Chromium.
- Build validation [#495](https://github.com/alfamaniya/Alfacodenow/actions/runs/51415089518) on the same source commit: npm ci, modular/Standalone build, and scripts/test-actions.mjs all succeeded.
- Artifact [playwright-e2e-9](https://github.com/alfamaniya/Alfacodenow/actions/runs/51415089429/artifacts/17696323487), ID `17696323487`: HTML report, responsive screenshots, and Playwright traces; 14-day retention.
- The browser suite covers tabs, buffer synchronization, Undo/Redo including coordinated Reset, Search, HTML/CSS/JS formatting, Preview, theme persistence, reload persistence, and the four documented viewport sizes on both targets.
- These results verify the automated functional suite. They do **not** approve screenshot baselines or mark permanent Visual QA catalogue scenarios PASS; human review and permanent evidence registration remain pending.
