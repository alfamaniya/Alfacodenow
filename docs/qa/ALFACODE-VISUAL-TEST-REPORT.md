# AlfaCode — Visual & Interaction Test Execution Report

**Work order:** WO-012  
**Catalogue:** [ALFACODE-TEST-CATALOG.md](./ALFACODE-TEST-CATALOG.md)  
**Skill:** [alfacode-visual-qa](../../.github/skills/alfacode-visual-qa/SKILL.md)  
**Report policy:** Append-only. Never delete or overwrite a previous run.

## How to use this report

1. Read the current test catalogue and this report before starting.
2. Create a new run section for each independent execution session.
3. Record environment and commit/build metadata before the first test.
4. Add exactly one result row for each scenario attempted. Keep each scenario independent.
5. Use only `PASS`, `FAIL`, `BLOCKED`, `NOT RUN`, or `NEEDS HUMAN REVIEW`.
6. A screenshot, browser trace, DOM measurement, console excerpt, or human confirmation must be referenced for the result when relevant.
7. Do not convert an old result into a new result. A retest gets a new row in a new run.
8. Keep tests not attempted visible as `NOT RUN` in the run summary; never omit them to inflate the pass count.

## Status definitions

| Status | Meaning |
|---|---|
| PASS | Exact expected behavior observed and evidence recorded. |
| FAIL | Actual behavior contradicts the expected result; reproduction and evidence recorded. |
| BLOCKED | A required environment, capability, or prerequisite is unavailable. |
| NOT RUN | Not attempted in this run. |
| NEEDS HUMAN REVIEW | A human judgment or confirmation is required. |

## Run template

Copy the complete section below and append it at the end of this file for each new run. Do not replace previous run sections.

---

# Run: [RUN-ID]

## 1. Run metadata

| Field | Value |
|---|---|
| Run ID | YYYYMMDD-HHMM-WEB-or-STANDALONE-commitshort |
| Start date/time and timezone | [actual timestamp + timezone] |
| Operator | [Copilot agent / human / pair] |
| Repository | alfamaniya/Alfacodenow |
| Branch | [branch] |
| Exact commit SHA | [full SHA] |
| Working tree | [clean / modified; list relevant changes] |
| Catalogue version | 1.0 |
| Target | [WEB / STANDALONE / BOTH] |
| Build identity/version | [visible build metadata or file hash] |
| Operating system/version | [actual OS/version] |
| Browser/version | [actual browser/version] |
| VS Code/Copilot version | [if applicable] |
| Viewport CSS pixels | [width × height] |
| Device scale factor | [actual value] |
| Browser zoom | [actual percentage] |
| Network state | [online / offline / localhost-only; describe how verified] |
| Automation capability | [Playwright/browser tool/desktop tool/manual; exact available capability] |
| Evidence directory | [actual directory or attachment reference] |
| Applicable work orders | [IDs reviewed] |
| Notes | [environment limitations] |

## 2. Run summary

| Status | Count |
|---|---:|
| PASS | 0 |
| FAIL | 0 |
| BLOCKED | 0 |
| NOT RUN | 0 |
| NEEDS HUMAN REVIEW | 0 |
| **Total applicable scenarios** | **0** |

- **Scenario IDs attempted:** [comma-separated IDs]
- **Scenario IDs not run:** [comma-separated IDs or “none”]
- **Defects found:** [IDs or “none observed”; do not use “none” if tests were not run]
- **Blockers:** [exact blockers or “none”]
- **Human reviews required:** [IDs or “none”]

## 3. Scenario results

Add one row per scenario. Do not combine different scenario IDs in one row.

| Test ID | Target | Viewport | Status | Expected result | Actual result | Evidence reference | Defect / follow-up |
|---|---|---|---|---|---|---|---|
| [ID] | [WEB/STANDALONE] | [W×H] | [status] | [catalogue expectation] | [observed fact] | [actual screenshot/trace/path] | [issue or none] |

### Detailed failure / human-review record

Repeat this block for each `FAIL` or `NEEDS HUMAN REVIEW` result.

#### [TEST-ID] — [short observed issue]

- **Target and build:** [WEB/STANDALONE, full commit, build]
- **Environment:** [OS, browser, viewport, zoom, network]
- **Priority suggestion:** [P0/P1/P2/P3]
- **Preconditions:** [exact state]
- **Test data:** [synthetic data]
- **Reproduction steps:**
  1. [step]
  2. [step]
  3. [step]
- **Expected:** [exact catalogue result]
- **Actual:** [what happened, without interpretation]
- **Affected element:** [visible label and selector/accessible name if available]
- **Measurements:** [bounding boxes, scroll sizes, focus state, timing; or “not measured”]
- **Evidence:** [actual screenshot/trace reference]
- **Console/network:** [relevant messages or “not inspected”]
- **Reproducibility:** [repeat count and outcomes]
- **Suggested follow-up:** [investigation needed; no source fix performed]

## 4. Defect register

| Defect ID | Test ID | Severity | Target | Short description | Evidence | Reproducible | Follow-up status |
|---|---|---|---|---|---|---|---|
| [D-YYYYMMDD-001] | [ID] | [P0-P3] | [target] | [description] | [reference] | [yes/no/unknown] | [open/triaged/resolved in separate WO] |

## 5. Blockers and limitations

| Test ID / domain | Status | Exact reason | What is required to continue |
|---|---|---|---|
| [ID or domain] | [BLOCKED/NOT RUN] | [specific unavailable capability/prerequisite] | [specific action] |

## 6. Run conclusion

- **Verified conclusions:** [only directly observed results]
- **Unverified areas:** [areas not executed]
- **Does this run prove complete application coverage?** No, unless every applicable scenario in the selected scope was run and passed; explain the actual scope.
- **Next single scenario:** [one ID only; leave blank when the run is complete]

---

## Historical runs

_No execution run has been recorded yet. The initial skill/catalogue creation is not a test run and does not imply any scenario has passed._
