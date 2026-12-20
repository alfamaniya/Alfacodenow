# Action Architecture

## Purpose

The action layer separates application behavior from component markup. Existing controls keep their current HTML, IDs, classes, layout, and visual design. Event wiring may remain in the relevant controller, but the operation triggered by a control belongs in an action group.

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
| `ui` | Navigation, tabs, dialogs, and interface-level behavior |
| `editor` | Editor buffers, undo/redo, and editing operations |
| `file` | Import, export, download, and file handling |
| `project` | Project lifecycle and project-level operations |
| `settings` | Application preferences and settings operations |

## Current migration

The first migrated actions are:

- `ui:activate-tab`
- `ui:show-settings`
- `ui:show-editor`
- `ui:toggle-sidebar`
- `ui:reveal-sidebar` (opens on hover without pinning)
- `ui:close-sidebar`
- `ui:close-open-sidebars`
- `editor:buffer-changed`
- `editor:paste-html-document`
- `file:import-html`

The editor and file actions use `window.AlfaCodeEditorRuntime` as a narrow bridge to the existing editor state, persistence, preview, and HTML-import implementation. Their event bindings now live in their respective action modules.

The remaining groups are registered but will be populated as existing behavior is moved in controlled stages. No new HTML controls are required for an action-only operation.
