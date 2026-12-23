# AlfaCode — AI Working Principles

> **Mandatory instructions for every AI agent working in this repository.**
> Read this file first, then read `WORK-ORDERS/README.md` and `WORK-ORDERS/ACTIVE.md` before starting any project task. For product architecture and implementation details, use the authoritative section guides linked from `docs/README.md`. These repository records take precedence over assumptions from conversation summaries or memory.

## 1. Project invariants

1. All user-interface text, buttons, messages, notifications, help content, and labels must be in English.
2. Do not change the existing visual layout, sizing, positioning, or order of UI elements without explicit user approval.
3. Keep features modular. Generate the modular web build and offline standalone build from the same source files.
4. Preserve existing architecture, behavior, compatibility, and user data unless the user explicitly authorizes a change.
5. Keep changes within the scope of the current request. Do not silently expand scope or discard earlier unfinished requirements.
6. Ask the user before implementing an ambiguous requirement or a change that conflicts with a previous decision.

## 2. Work-order system is mandatory

Every user request that requires an implementation, code change, documentation change, configuration change, or other repository operation must be recorded and tracked through `WORK-ORDERS/`.

Before project work:

1. Read `WORK-ORDERS/README.md`.
2. Read `WORK-ORDERS/ACTIVE.md`.
3. Read the individual records related to the current request.
4. Inspect the latest commit on `main` and the real CI state. Do not assume that a prior conversation summary describes the current repository state.
5. Check whether the new request overlaps with, changes, or conflicts with any active work order.

For every new execution request:

1. Inspect the latest `main` and active work orders first.
2. Preserve the user's original request verbatim, in its original language, in a new individual work-order file.
3. Assign the next unique sequential ID (`WO-001`, `WO-002`, ...).
4. Store the file under `WORK-ORDERS/YYYY/MM/`.
5. Translate the request into explicit, testable acceptance criteria without dropping any condition, constraint, or detail.
6. Add the work order to `WORK-ORDERS/ACTIVE.md`.
7. Commit the registration to GitHub before implementing the requested change.
8. Only after registration is confirmed, begin implementation from that recorded work order.

**Registration and implementation are separate stages.** A registered request is not completed merely because its record has been committed.

## 3. Work-order records and status

Each `WO-XXX.md` must preserve:

- The exact original user request.
- Registration date, unique ID, and overall status.
- Testable acceptance criteria.
- Execution history and decisions, without erasing earlier history.
- Changed files and a summary of changes.
- Tests run and their actual results.
- CI status and run ID, if available.
- Remaining issues and blocked items.
- Exact implementation commit SHA and GitHub commit URL.

Criterion statuses:

- `[ ]` Not completed.
- `[x]` Completed and verified.
- `[!]` Problem or review required.
- `[-]` Cancelled, with a stated reason.

Overall statuses:

- `Pending`
- `In Progress`
- `Blocked`
- `Verification`
- `Completed`
- `Cancelled`

Never mark a criterion `[x]` until its required tests and verification have passed. A commit alone is not evidence of completion.

## 4. Implementation procedure

Before changing source files:

1. Fetch and inspect the latest `main`.
2. Reread the applicable work-order record and its acceptance criteria.
3. Check relevant active work and prior decisions for conflicts.
4. Make only changes authorized by the request.
5. Add or update relevant regression tests.
6. Run the relevant tests and build checks.
7. Inspect GitHub Actions/CI for the exact resulting commit.
8. When feasible, verify the actual UI and the offline standalone build.
9. Record evidence and results in the work-order file.

Do not claim that a test, build, UI check, CI run, commit, or deployment succeeded unless a tool or verifiable result confirms it. If a workflow has not appeared, is queued, or is still running, report that exact state instead of claiming success.

## 5. Commits and progress updates

- Commit the work-order registration before implementation.
- Commit implementation changes with clear messages.
- Record exact full commit SHAs and direct GitHub commit URLs.
- Keep the work-order record updated as execution progresses.
- Do not overwrite or remove the original request or earlier execution history.
- Do not treat generated build commits as proof that the requested behavior was verified.

## 6. Completion and archive

A work order may be marked `Completed` only when every acceptance criterion is verified.

After full verification:

1. Record final results, tests, CI evidence, changed files, and implementation commits in its individual file.
2. Remove the completed item from `WORK-ORDERS/ACTIVE.md`.
3. Add its ID and record link to `WORK-ORDERS/ARCHIVE.md`.
4. Keep the individual work-order file permanently.

Incomplete, blocked, cancelled-with-follow-up, or verification-pending work must remain visible in `ACTIVE.md` with its accurate status. Never delete historical work-order records.

## 7. Session continuity

At the beginning of every new project session, reread this file and the work-order index. Use GitHub as the source of truth for current files, commits, and CI status. Conversation memory and summaries are aids only; they must never replace repository inspection.

A new request does not cancel or supersede unfinished work unless the user explicitly says so. Preserve all earlier requirements and decisions, and ask before resolving conflicts.

## 8. Final operating rule

**Record first. Read the recorded request. Implement only its authorized scope. Test. Verify CI and behavior. Record evidence. Archive only after confirmation.**

These principles are mandatory for all AI-assisted work in AlfaCode.
