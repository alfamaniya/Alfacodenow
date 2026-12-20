# Action Architecture

## Purpose

The action layer owns the operations triggered by application controls and events. Component markup and the existing UI must remain unchanged during architecture-only migrations.

Event listeners may live in the relevant action module when that module owns the corresponding behavior. A separate controller may remain only as a thin adapter for event capture and context collection; it must not contain business logic or forward an operation to a legacy runtime implementation.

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
| `ui` | Navigation, tabs, sidebars, resizing, and interface-level behavior |
| `editor` | Editor buffers, preview, paste, document import application, undo/redo, and editing operations |
| `file` | Import, export, download, and file I/O |
| `project` | Project lifecycle and project-level operations |
| `settings` | Application preferences and settings operations |

## Registered actions at migration baseline

The following **13 actions** are registered on `main` at code migration commit `32abbed8dbe5099305b3aeaa0155aa379caba42e`.

### UI — 8 actions

- `ui:activate-tab`
- `ui:request-clear`
- `ui:show-settings`
- `ui:show-editor`
- `ui:toggle-sidebar`
- `ui:reveal-sidebar`
- `ui:close-sidebar`
- `ui:close-open-sidebars`

### Editor — 4 actions

- `editor:clear`
- `editor:buffer-changed`
- `editor:paste-html-document`
- `editor:import-html-document`

### File — 1 action

- `file:import-html`

The `project` and `settings` groups are registered but empty.

## Migration status

The following operations now live in their respective action modules:

| Area | Current owner | Responsibility |
| --- | --- | --- |
| Tabs and view navigation | `actions/ui-actions.js` | Tab activation, keyboard tab navigation, Settings navigation, and returning to the editor |
| Clear confirmation | `actions/ui-actions.js` | Confirms active-tab or all-tab clearing before dispatching the editor operation |
| Sidebar behavior | `actions/ui-actions.js` | Sidebar controllers, open/close/pin/reveal behavior, hover timers, responsive close behavior, and mobile outside-tap handling |
| Sidebar resizing | `actions/ui-actions.js` | Pointer, keyboard, and double-click resizing, width limits, and persisted dimensions |
| Editor/Preview divider | `actions/ui-actions.js` | Pointer/keyboard resizing, bounds, and persisted split ratio |
| Editor clearing | `actions/editor-actions.js` | Clears the active editor buffer or all three buffers, updates Preview, and persists immediately |
| Editor input | `actions/editor-actions.js` | Input event handling, preview scheduling, and persistence |
| Preview | `actions/editor-actions.js` | Document construction, iframe rendering, preview errors, and console/message forwarding |
| Paste | `actions/editor-actions.js` | Full-document detection, HTML/CSS/JS splitting, insertion at the selected range, duplicate-block prevention, persistence, rendering, and notifications |
| Applying an imported document | `actions/editor-actions.js` | HTML/CSS/JS extraction, editor buffer updates, persistence, rendering, tab selection, and notifications |
| Reading/importing a file | `actions/file-actions.js` | File type/size validation, FileReader lifecycle, file-picker/keyboard/drop listeners, and dispatch to the editor document-import action |

### Remaining bridge and compatibility files

- `src/scripts/editor.js` is a narrow DOM bridge. It exposes the editor textareas, preview iframe, and toast helper through `window.AlfaCodeEditorDOM`; it does not own preview, persistence, parsing, Paste, or file-import behavior.
- `src/scripts/ui-interactions.js` is a compatibility entry point retained for the existing build layout. It contains no UI controllers or event handlers; those are now in `actions/ui-actions.js`.
- `project` and `settings` remain empty action groups because corresponding project lifecycle and preferences operations have not yet been implemented.
- UI controls that are still unimplemented (Undo, Redo, Download, Reset, Search, Help, header Settings, and Preview actions) are not made functional by the action registry.

## Target architecture principles

1. **Action modules own operations.** Parsing, validation, state transitions, persistence decisions, rendering requests, and user-facing operation outcomes belong in an appropriate action group.
2. **DOM access stays explicit.** Where an action needs stable UI nodes, use a small documented DOM bridge instead of a legacy object containing business methods.
3. **Shared behavior has one owner.** If editor and file workflows need a shared parser or buffer operation, use one explicit editor action/service rather than duplicating behavior.
4. **No UI redesign.** Existing HTML, IDs, classes, dimensions, styles, order, and visual behavior are preserved unless the user explicitly approves a UI change.
5. **No inactive-control scope creep.** Do not activate placeholder controls merely as part of moving existing behavior.

## Completion and verification criteria

An operation is considered migrated when:

- Its implementation lives in the appropriate action module.
- No legacy controller retains or forwards its business operation.
- The action is covered by focused automated tests.
- Modular and standalone builds pass.
- Existing user-visible behavior is preserved.
- Browser verification is recorded separately and only after actual browser testing.

GitHub Actions run `50662530379` for code commit `32abbed8dbe5099305b3aeaa0155aa379caba42e` passed:
- Modular and standalone build validation.
- Action registry and editor/file action tests.

This verifies the automated build and test workflow, not manual browser behavior. Pointer/touch/keyboard interaction, responsive layouts, real file selection, iframe behavior, and LocalStorage recovery still require browser acceptance tests.
