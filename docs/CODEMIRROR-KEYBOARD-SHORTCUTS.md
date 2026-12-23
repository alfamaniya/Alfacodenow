# AlfaCode — CodeMirror 6 Keyboard Shortcuts

This reference lists shortcuts contributed by the keymaps currently included in AlfaCode's CodeMirror `basicSetup`, plus the active Search, History, and Folding keymaps. It does not describe shortcuts from other editors.

## Platform notation

- **Mod** means **Ctrl** on Windows/Linux and **Cmd (⌘)** on macOS.
- A platform-specific alternative is shown only where the CodeMirror keymap defines one.
- These bindings are confirmed from the configured keymap source. Browser, operating-system, keyboard-layout, and device interception can affect them; manual verification on every supported platform has not been claimed.

## Editing and selection

| Shortcut | Action |
|---|---|
| `Mod+A` | Select all |
| `Mod+/` | Toggle line comment |
| `Alt+A` | Toggle block comment |
| `Mod+Enter` | Insert a blank line |
| `Alt+↑` / `Alt+↓` | Move the current line up / down |
| `Shift+Alt+↑` / `Shift+Alt+↓` | Copy the current line up / down |
| `Mod+Alt+↑` / `Mod+Alt+↓` | Add a cursor above / below |
| `Mod+[` / `Mod+]` | Decrease / increase indentation |
| `Shift+Mod+K` | Delete the current line |
| `Shift+Mod+\\` | Move to the matching bracket |
| `Alt+L` (macOS: `Ctrl+L`) | Select the current line |
| `Mod+I` | Select the parent syntax node |

## Undo and redo

| Shortcut | Action |
|---|---|
| `Mod+Z` | Undo |
| `Mod+Y` | Redo (macOS: `Cmd+Shift+Z`; Linux also defines `Ctrl+Shift+Z`) |
| `Mod+U` | Undo the current selection |
| `Alt+U` (macOS: `Cmd+Shift+U`) | Redo the current selection |

The editor's Undo/Redo history is per document. AlfaCode additionally coordinates a Project Reset as one multi-tab operation: one Undo/Redo restores or clears HTML, CSS, and JavaScript together.

## Search and navigation

| Shortcut | Action |
|---|---|
| `Mod+F` | Open the Search panel |
| `F3` or `Mod+G` | Find next |
| `Shift+F3` or `Shift+Mod+G` | Find previous |
| `Mod+Alt+G` | Go to Line |
| `Mod+D` | Select the next occurrence |
| `Mod+Shift+L` | Select all occurrences of the current selection |
| `Escape` (while Search is focused) | Close the Search panel |

Search operates on the active editor document. Cross-tab search is not implemented by this keymap.

## Completion and snippets

| Shortcut | Action |
|---|---|
| `Ctrl+Space` (macOS: `Alt+`` or `Alt+I`) | Open completion suggestions |
| `↑` / `↓` | Move through completion suggestions |
| `Enter` | Accept the selected completion |
| `Escape` | Close the completion popup |
| `Tab` / `Shift+Tab` (while a snippet is active) | Move to the next / previous snippet placeholder |

Snippet placeholders are activated only after a snippet completion is accepted. Tab navigation is temporary and does not replace ordinary indentation behavior when no snippet is active.

## Emmet expansion

| Shortcut | Action |
|---|---|
| `Mod+Alt+E` | Expand the abbreviation at the cursor in an allowed HTML or CSS context |

Emmet expansion is explicit and is available in the HTML and CSS editors only. It does not replace ordinary `Tab` or `Shift+Tab`, so existing snippet-placeholder navigation remains intact. It is not enabled in the JavaScript editor.

## Code folding

| Shortcut | Action |
|---|---|
| `Ctrl+Shift+[` (macOS: `Cmd+Alt+[`) | Fold the current code region |
| `Ctrl+Shift+]` (macOS: `Cmd+Alt+]`) | Unfold the current code region |
| `Ctrl+Alt+[` | Fold all regions |
| `Ctrl+Alt+]` | Unfold all regions |

## Notes and verification

- The keymap is assembled by CodeMirror `basicSetup`: default editing, history, search, folding, completion, and close-brackets keymaps.
- Comment shortcuts are provided by the active default keymap; whether a comment command is meaningful depends on the language's configured comment syntax.
- `Ctrl+Space` starts completion on Windows/Linux. On macOS, CodeMirror also defines `Alt+`` and `Alt+I` alternatives.
- `Enter` accepts the selected completion; arrow keys move through suggestions and `Escape` closes the completion popup.
- After accepting an AlfaCode snippet, `Tab` advances through its placeholders, `Shift+Tab` moves to the previous placeholder, and `Escape` exits snippet mode. These snippet bindings are installed only while a snippet with tab stops is active; ordinary Tab behavior outside a snippet is unchanged.
- These are source-confirmed defaults, not a claim that every shortcut has been manually tested on Windows, macOS, Linux, mobile keyboards, or every browser.
- The visible Undo/Redo and Search toolbar controls remain available; shortcuts are additional access paths.

## Sources

- [CodeMirror Basic Setup source](https://github.com/codemirror/basic-setup/blob/main/src/codemirror.ts)
- [CodeMirror Commands reference](https://codemirror.net/docs/ref/#commands)
- [CodeMirror Search reference](https://codemirror.net/docs/ref/#search)
- [CodeMirror Folding reference](https://codemirror.net/docs/ref/#language.foldGutter)
