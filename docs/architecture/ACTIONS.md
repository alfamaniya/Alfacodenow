# Action Architecture

## Purpose

The action layer is the implementation layer for operations triggered by application controls and events. Component markup and the existing UI must remain unchanged during architecture-only migrations.

Event listeners may remain in a thin controller/adapter when needed to collect DOM events and context. They must dispatch to an action and must not retain the operation's business logic or delegate the operation back to a legacy runtime implementation.

## Registry contract

The global registry is exposed as `window.AlfaCodeActions` and currently uses API version `1`.

- `registerGroup(group, handlers)` registers a group and an optional map of named handlers.
- `register(group, name, handler)` adds one handler to an existing group.
- `has(group, name)` reports whether an action is registered.
- `run(group, name, context)` invokes an action with one context object and always returns a Promise.

Registration errors (invalid names, duplicate groups/actions, or non-function handlers) throw immediately so configuration mistakes are visible during startup.

## Execution result

A successful action resolves to:

```js
{
  ok: true,
  status: "fulfilled",
  group: "ui",
  name: "show-settings",
  value: { view: "settings" }
}
```

A missing or failed action resolves to:

```js
{
  ok: false,
  status: "rejected",
  group: "ui",
  name: "unknown-action",
  error: {
    code: "ACTION_NOT_FOUND",
    message: "Unknown action: ui:unknown-action"
  }
}
```

Expected error codes are `INVALID_ACTION_REFERENCE`, `ACTION_NOT_FOUND`, and `ACTION_FAILED`. Handler return values are placed in `value`; synchronous and asynchronous handlers follow the same result contract.

## Groups

| Group | Responsibility |
| --- | --- |
| `ui` | Navigation, tabs, sidebars, dialogs, and interface-level behavior |
| `editor` | Editor buffers, preview, paste, undo/redo, and editing operations |
| `file` | Import, export, download, and file I/O |
| `project` | Project lifecycle and project-level operations |
| `settings` | Application preferences and settings operations |

## Registered actions at baseline

The following 10 actions are registered on `main` at baseline commit `8124ddd013a86da7b61caa716b3ec43d71de213e`.

### UI

- `ui:activate-tab`
- `ui:show-settings`
- `ui:show-editor`
- `ui:toggle-sidebar`
- `ui:reveal-sidebar`
- `ui:close-sidebar`
- `ui:close-open-sidebars`

### Editor

- `editor:buffer-changed`
- `editor:paste-html-document`

### File

- `file:import-html`

The `project` and `settings` groups are registered and empty.

## Migration status at baseline

Registration and execution are not the same as complete migration. The current implementation has the following boundaries:

| Area | Action-module responsibility | Logic still outside the action module |
| --- | --- | --- |
| Tabs and view navigation | Implements tab state and view switching | DOM event binding remains in `ui-interactions.js` |
| Sidebar open/close/reveal | Dispatches to named actions | Sidebar state/controller behavior remains in `ui-interactions.js` |
| Editor input | Receives `editor:buffer-changed` | Preview scheduling and persistence are delegated to `AlfaCodeEditorRuntime` in `editor.js` |
| Full-document paste | Owns the Paste event listener and action registration | HTML parsing, insertion, persistence, and rendering are delegated to `AlfaCodeEditorRuntime` |
| HTML import | Owns file-picker/drop listeners and the action registration | FileReader, validation, parsing, editor updates, persistence, and rendering are delegated to `AlfaCodeEditorRuntime` |
| Resize behavior | No complete resize action yet | Sidebar controllers, width reconciliation, pointer/keyboard resizing, and split resizing remain in `ui-interactions.js` |

The `editor.js` file also owns preview construction, rendering, storage behavior, HTML splitting, and preview messaging. These are migration targets, not responsibilities that should remain in a permanent legacy runtime bridge.

## Target architecture

1. **Action modules own operations.** Parsing, validation, state transitions, persistence decisions, rendering requests, and user-facing operation outcomes belong in an appropriate action group.
2. **Adapters own event capture only.** A thin adapter may read the relevant DOM event, identify the control, and dispatch an action with a small context object.
3. **Runtime bridges stay narrow.** A bridge may expose stable DOM references or low-level browser primitives where unavoidable. It must not expose legacy business operations such as `readHtmlFile`, `pasteHTMLDocument`, or a generic `persist`/preview implementation that action modules merely call.
4. **Shared behavior has one owner.** If editor and file workflows need a shared parser or buffer operation, define one explicit editor action/service and test its contract rather than duplicating the behavior.
5. **No UI redesign.** Existing HTML, IDs, classes, dimensions, styles, order, and visual behavior are preserved unless the user explicitly approves a UI change.

## Completion criteria

An operation is fully migrated only when:

- The action module contains the operation's implementation.
- Legacy controllers contain only event capture/adapter code for that operation.
- No action simply forwards the operation to the old runtime implementation.
- The action is covered by focused automated tests.
- Modular and standalone builds pass.
- Existing user-visible behavior is preserved; browser verification is recorded separately when available.


## Verification after migration

The migration to baseline commit `32abbed8dbe5099305b3aeaa0155aa379caba42e` passed GitHub Actions run `50662530379`:
- Modular and standalone builds: passed.
- Action registry and editor/file tests: passed.

The CI suite verifies build generation and automated action contracts. It does not constitute manual browser-level regression testing. Pointer/touch/keyboard interaction, responsive layouts, real file selection, iframe behavior, and LocalStorage recovery still require browser acceptance tests.
