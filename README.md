# Alfa-Code

## Project rules

1. **UI language:** All user-interface text, buttons, messages, notifications, help content, and labels must be in English.
2. **UI fidelity:** Do not change the existing visual layout, sizing, positioning, or order of UI elements without explicit approval.
3. **Architecture:** Develop features in modular source files. Generate the modular web build and offline standalone build from the same sources.

## Build

Requires Node.js. No third-party packages are required.

```bash
node scripts/build.mjs
```

For automatic rebuilding while you edit source files, start watch mode:

```bash
node scripts/build.mjs --watch
```

Watch mode performs an initial build, then regenerates all outputs after changes to files under `src/`. It ignores generated output folders. Keep this command running while you work; press `Ctrl+C` to stop it.

Generated outputs:

- `index.html` — modular entry point.
- `assets/app.css` — generated application styles.
- `assets/app.js` — generated application logic.
- `dist/Alfa-Code-standalone.html` — single-file build with embedded CSS and JavaScript for offline testing.

The standalone file has no external stylesheet or script dependencies. Edit component files under `src/` and JavaScript modules under `src/scripts/`, then run the build command to refresh all outputs, or keep watch mode running to rebuild automatically after each source change. The JavaScript bundle is assembled in this order: UI interactions, then editor/import/live preview.
