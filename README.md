# Alfa-Code

> **AI contributors:** Read the mandatory repository rules in [AGENTS.md](AGENTS.md) before making any changes. Work must be registered and tracked through [WORK-ORDERS/](WORK-ORDERS/README.md).

## Project rules

1. **UI language:** All user-interface text, buttons, messages, notifications, help content, and labels must be in English.
2. **UI fidelity:** Do not change the existing visual layout, sizing, positioning, or order of UI elements without explicit approval.
3. **Architecture:** Develop features in modular source files. Generate the modular web build and offline standalone build from the same sources.

## Build

Requires Node.js 26 LTS and npm. The supported major is declared in [`.nvmrc`](.nvmrc) and enforced by `package.json`; use `nvm use` (or install Node.js 26 manually), then install the pinned project dependencies with `npm ci` before building or running automated tests.

Run the build in automatic watch mode:

```bash
node scripts/build.mjs
```

This performs an initial build, then automatically regenerates all outputs whenever a source file under `src/` changes. Keep the command running while you work; press `Ctrl+C` to stop it.

To perform only one build and exit:

```bash
node scripts/build.mjs --once
```

Generated outputs:

- `index.html` — modular entry point.
- `assets/app.css` — generated application styles.
- `assets/app.js` — generated application logic.
- `dist/Alfa-Code-standalone.html` — single-file build with embedded CSS and JavaScript for offline testing.

Edit component files under `src/` and JavaScript modules under `src/scripts/`. Keep project-wide color tokens in `src/styles/tokens/colors.css`; the build prepends this file to the shared stylesheet so both web and standalone outputs use the same color definitions. Watch mode monitors the source directories, including `src/styles/tokens/`, and ignores generated output folders, preventing rebuild loops. The JavaScript bundle is assembled in this order: UI interactions, then editor/import/live preview.


## Centralized color tokens

All project UI colors and color-derived shadows are defined in `src/styles/tokens/colors.css`. The build includes this file in the web and standalone stylesheets and injects the same tokens into the sandboxed live preview so the default example uses the shared palette. Avoid adding literal UI colors elsewhere; add or reuse a token instead. User-authored preview content may define its own colors independently.


## Automated versioning and browser cache

The application release version is maintained in `package.json`. GitHub Actions adds its automatically increasing workflow run number and the UTC build timestamp to the header and document metadata.

Each generated CSS and JavaScript asset receives its own short SHA-256 content hash in the URL (for example, `assets/app.js?v=<content-hash>`). A URL changes only when that asset's contents change, so unchanged assets remain browser-cacheable. The standalone HTML build embeds all CSS and JavaScript and remains fully usable offline without versioned external asset requests.


## Playwright end-to-end tests

Playwright runs isolated Chromium browser tests against both the modular Web build and the generated offline Standalone HTML. It is a development-only dependency and is not included in either application bundle.

Install project dependencies and the Chromium browser once:

```bash
npm ci
npx playwright install chromium
```

Build both application targets before running browser tests:

```bash
node scripts/build.mjs --once
```

Run both targets, or select one:

```bash
npm run test:e2e
npm run test:e2e:web
npm run test:e2e:standalone
```

The Web target is served locally at `http://127.0.0.1:4173/`; the Standalone target is served from the generated `dist/Alfa-Code-standalone.html` at `/standalone.html`. The test server binds only to localhost and serves only the app entry, generated assets, and Standalone artifact.

Playwright reports are written to `playwright-report/`; screenshots and traces are written to `test-results/playwright/`. CI uploads these outputs as a workflow artifact. Automated E2E success does not automatically mark manual/visual catalogue scenarios as PASS. Screenshot baselines and permanent evidence must meet the human-review rules in docs/sections/09-TESTING-AND-QA.fa.md.

See [مرکز مستندات](docs/README.md) for the authoritative section guides and [Testing & QA](docs/sections/09-TESTING-AND-QA.fa.md) for browser-test commands, targets, CI, and evidence policy.


## Project documentation

The authoritative documentation hub is [docs/README.md](docs/README.md). It links to one maintained guide for each project section, and records which historical QA/review artifacts are retained. Do not create overlapping roadmap or feature-status documents; update the owning section guide and the relevant Work Order instead.
