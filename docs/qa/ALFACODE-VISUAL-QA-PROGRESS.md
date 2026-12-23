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
| Latest incremental run | `20261223-1818-BOTH-e8e06ed` |
| Tested full commit SHA | `e8e06ed89ea739cd67d5d7ca6693b8066c215b2d` |
| Tested build identity | `v1.0.0+416`, build `416`, updated `2026-12-23T17:13:34.573Z` |
| Catalogue version | 1.0 |
| Catalogue scenario definitions | 195 |
| Applicable target executions | 379 |
| Baseline run PASS | 48 |
| Incremental batch PASS | 2 |
| Cumulative verified PASS | 50 |
| FAIL | 0 |
| BLOCKED | 0 |
| NOT RUN | 329 |
| NEEDS HUMAN REVIEW | 0 |
| Next scenario ID | `HDR-002` |
| Next target | `WEB` |
| Next execution key | `HDR-002|WEB` |
| Last batch result | HDR-001 PASS on WEB and STANDALONE |
| Last evidence directory | `docs/qa/evidence/20261223-1818-BOTH-e8e06ed/` |

The next execution is derived from the catalogue order and the latest run's recorded PASS rows. The baseline checkpoint originally pointed to `HDR-001 — WEB`; batch `20261223-1818-BOTH-e8e06ed` has since verified both HDR-001 targets, so the current cursor is `HDR-002 — WEB`. Do not repeat a verified PASS from the same tested build unless the user asks for a retest.

## Reconciliation note — 2026-12-23

The latest run summary in the execution report is internally consistent: 48 PASS + 331 NOT RUN = 379 applicable target executions. Two narrative lines in that same historical run incorrectly state that 361 and 377 target executions remain. Preserve those historical lines; this checkpoint treats the run-summary table (331 NOT RUN) and the per-scenario result rows as authoritative. Do not use the stale 361/377 narrative figures as a progress cursor.

The catalogue currently contains 195 scenario-definition rows and 379 applicable target executions. Earlier work-order notes that refer to 203 scenarios must not override the current catalogue readback.

## Batch history

### Batch 20261223-1818-BOTH-e8e06ed

- Executions: HDR-001|WEB PASS, HDR-001|STANDALONE PASS
- Tested commit: `e8e06ed89ea739cd67d5d7ca6693b8066c215b2d`
- Evidence: [batch evidence](./evidence/20261223-1818-BOTH-e8e06ed/)
- Batch artifact commit SHA/URL: `e8c84a1bb332b677b9e300c1cf1ef2799c9ccdb4` — [commit](https://github.com/alfamaniya/Alfacodenow/commit/e8c84a1bb332b677b9e300c1cf1ef2799c9ccdb4)
- Exact-commit CI: No CI run found for `e8c84a1bb332b677b9e300c1cf1ef2799c9ccdb4`
- Next: HDR-002|WEB

Append one concise entry after each future batch, recording:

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
