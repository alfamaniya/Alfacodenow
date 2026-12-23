# AlfaCode Playwright E2E

## Purpose and boundaries

Playwright is the Chromium browser automation engine for AlfaCode end-to-end tests. It is a development/CI tool only: it is not imported by application source, included in the modular bundle, or embedded in the Standalone HTML.

The initial `PWE2E-*` tests are infrastructure smoke checks. They prove that each target can launch and expose the editor tabs. They are not mapped to catalogue scenarios and must not increase the Visual QA PASS totals.

The canonical scenario definitions, durable screenshots, append-only report, and incremental execution limit remain governed by:
- `.github/skills/alfacode-visual-qa/SKILL.md`
- `.github/skills/alfacode-visual-qa-runner/SKILL.md`
- `docs/qa/ALFACODE-TEST-CATALOG.md`
- `docs/qa/ALFACODE-VISUAL-TEST-REPORT.md`
- `docs/qa/ALFACODE-VISUAL-QA-PROGRESS.md`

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

Run a selected test by its stable infrastructure ID:

```bash
npm run test:e2e:web -- --grep PWE2E-WEB-001
npm run test:e2e:standalone -- --grep PWE2E-STANDALONE-001
```

## Targets and local server

`playwright.config.mjs` defines two independent projects:

| Project | URL | Source |
|---|---|---|
| `web-chromium` | `http://127.0.0.1:4173/` | Modular `index.html` and generated assets |
| `standalone-chromium` | `http://127.0.0.1:4173/standalone.html` | `dist/Alfa-Code-standalone.html` |

The test server is `scripts/serve-test.mjs`. It binds only to loopback and serves only the application entry, generated assets, and standalone artifact. The server does not expose the repository filesystem.

Every Playwright test gets an isolated browser context. Use synthetic test content only. Do not use real project data.

## Current smoke tests

- `PWE2E-WEB-001`: load modular Web app, verify HTML/CSS/JS tabs, switch to CSS, verify active CodeMirror view, capture a diagnostic screenshot, and detect uncaught page errors.
- `PWE2E-STANDALONE-001`: load Standalone, verify HTML/CSS/JS tabs, switch to JS, block and record non-local network requests, capture a diagnostic screenshot, and detect uncaught page errors.

The Standalone test blocks external requests at the browser context level and asserts that none are attempted. It does not change the host machine's network connection.

## Output and failure diagnosis

- HTML report: `playwright-report/`
- Screenshots, traces, and test output: `test-results/playwright/`
- On failure, the configuration captures screenshots and retains Playwright traces.
- Open a trace locally with:

```bash
npx playwright show-trace test-results/playwright/<trace-file>.zip
```

The GitHub Actions workflow uploads these folders as the `playwright-e2e-<run-number>` artifact for 14 days.

## Visual regression baseline policy

Do not generate or accept screenshot baselines blindly. A baseline must be captured from the intended build, inspected by a human, and committed deliberately. Update snapshots only for an approved UI change, and review the resulting image diff. Pixel comparison does not establish usability, accessibility, or correct interaction.

For a catalogue-mapped visual scenario, copy the relevant screenshot to the canonical permanent evidence path:
`docs/qa/evidence/<RUN-ID>/<TARGET>/<TEST-ID>-<WIDTH>x<HEIGHT>-<STATE>.png`.
Reopen the saved image and link it from the append-only QA report before recording PASS. Keep the existing maximum of two scenario-target executions per incremental runner invocation.

## CI

`.github/workflows/playwright.yml` runs on relevant source, test, dependency, and Playwright configuration changes, as well as manual workflow dispatch. It:
1. installs the pinned dependencies with `npm ci`;
2. builds modular Web and offline Standalone outputs;
3. installs Chromium and its Ubuntu dependencies;
4. runs both target projects;
5. uploads reports, screenshots, and traces even when tests fail.

A failing Playwright test fails the workflow. Documentation-only changes do not trigger this browser workflow.

## Troubleshooting

- **`npm ci` fails:** confirm `package.json` and `package-lock.json` are committed together; do not bypass the lockfile.
- **`npx playwright` cannot find the executable:** verify the lockfile contains the Playwright CLI `bin` metadata and reinstall with `npm ci`.
- **Chromium is missing:** run `npx playwright install chromium`.
- **Port 4173 is occupied:** stop the existing local test server or set a different `PORT` and matching `baseURL` in the config.
- **Standalone test fails due external requests:** inspect the recorded request URLs; do not whitelist an external runtime dependency without checking the offline requirement.
- **Visual difference:** inspect the screenshot/trace and current build first. Do not update a baseline simply to silence a failure.
