# Work Orders

This directory is the source of truth for recording, executing, verifying, and archiving user requests that require changes to AlfaCode.

## Rules

1. Before starting project work, read this file, `ACTIVE.md`, and the relevant work-order files.
2. Before creating a work order, inspect the latest state of the repository's `main` branch and existing active work orders.
3. Preserve the user's original request in its original language and wording. Add acceptance criteria without removing constraints or details.
4. Assign each new request a unique sequential ID (`WO-001`, `WO-002`, ...). Store its file under the year and month in which it was registered.
5. Commit the new work-order record and update `ACTIVE.md` before implementing the requested source changes. Registration and implementation are separate steps.
6. Before changing source files, fetch and inspect the latest `main`, reread the work order, and check for conflicts with earlier decisions and active work.
7. Keep changes within the user's requested scope. Do not alter UI, architecture, or existing behavior without authorization.
8. Add or run relevant tests, inspect CI, and verify the standalone build and actual UI when feasible.
9. Never mark a criterion complete until its required checks have passed. A commit alone is not proof of completion.
10. Record changed files, change summary, tests and results, CI status and run ID, remaining issues, exact commit SHA, and commit URL in the work-order file.
11. Keep incomplete, blocked, and verification work in `ACTIVE.md`. Archive only fully verified work. Never delete historical work-order files.
12. If requirements are ambiguous or conflict with prior decisions, ask the user before implementing the ambiguous or conflicting part.
13. Never claim a change, test, CI run, or verification succeeded unless the relevant tool confirms it.

## Status values

Work-order status:
- `Pending`
- `In Progress`
- `Blocked`
- `Verification`
- `Completed`
- `Cancelled`

Criterion status:
- `[ ]` Not completed
- `[x]` Completed and verified
- `[!]` Problem or review required
- `[-]` Cancelled, with a reason

## Registration and execution sequence

1. Inspect repository and active work.
2. Create a uniquely identified work-order file with the original request and testable acceptance criteria.
3. Add it to `ACTIVE.md`.
4. Commit the registration.
5. Fetch the latest `main`, reread the work order, then implement.
6. Test and verify; record evidence and commits.
7. Once every criterion is verified, remove the item from `ACTIVE.md` and add it to `ARCHIVE.md`.

The original request and execution history in each work-order file are permanent project records.
