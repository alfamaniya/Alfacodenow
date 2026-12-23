# AlfaCode Visual QA — Durable Progress Checkpoint

**Checkpoint schema:** 1.0  
**Related work orders:** WO-012, WO-013  
**Canonical catalogue:** [ALFACODE-TEST-CATALOG.md](./ALFACODE-TEST-CATALOG.md)  
**Execution report:** [ALFACODE-VISUAL-TEST-REPORT.md](./ALFACODE-VISUAL-TEST-REPORT.md)

## Current cursor

| Field | Value |
|---|---|
| State | In progress |
| Last baseline run | `20261223-1730-BOTH-3de8e4d` |
| Baseline tested commit | `3de8e4d521bea664949eacfbb6a60c7094eb37aa` |
| Catalogue version | 1.0 |
| Catalogue scenario definitions | 195 |
| Applicable target executions | 379 |
| Baseline run PASS | 48 |
| Baseline run FAIL | 0 |
| Baseline run BLOCKED | 0 |
| Baseline run NOT RUN | 331 |
| Baseline run NEEDS HUMAN REVIEW | 0 |
| Next scenario ID | `HDR-001` |
| Next target | `WEB` |
| Next execution key | `HDR-001|WEB` |
| Last batch result | Baseline run; not a new incremental batch |
| Last evidence directory | `docs/qa/evidence/20261223-1730-BOTH-3de8e4d/` |

The next execution is derived from the catalogue order and the latest run's recorded PASS rows. The prior run explicitly identifies `HDR-001 — WEB` as the next scenario. Do not repeat a verified PASS from the same tested build unless the user asks for a retest.

## Reconciliation note — 2026-12-23

The latest run summary in the execution report is internally consistent: 48 PASS + 331 NOT RUN = 379 applicable target executions. Two narrative lines in that same historical run incorrectly state that 361 and 377 target executions remain. Preserve those historical lines; this checkpoint treats the run-summary table (331 NOT RUN) and the per-scenario result rows as authoritative. Do not use the stale 361/377 narrative figures as a progress cursor.

The catalogue currently contains 195 scenario-definition rows and 379 applicable target executions. Earlier work-order notes that refer to 203 scenarios must not override the current catalogue readback.

## Batch history

No incremental runner batch has been executed yet. Append one concise entry after each future batch, recording:

- Run ID and tested commit/build.
- One or two exact scenario-target executions and results.
- Evidence directory and report links.
- Batch artifact commit SHA/URL.
- Exact CI run ID/status or `No CI run found`.
- Next scenario ID and target.

## Rules

1. One invocation may execute at most two scenario-target executions.
2. WEB and STANDALONE are separate executions.
3. After one or two executions, update the report and this checkpoint, commit the QA artifacts, verify the exact commit/CI state, and stop.
4. Never skip an earlier outstanding execution or repeat a verified PASS for the same build without an explicit retest request.
5. Never delete or rewrite historical report entries or screenshot evidence.
6. If the next execution cannot be determined from actual rows, write `Unknown — reconciliation required` and stop.
