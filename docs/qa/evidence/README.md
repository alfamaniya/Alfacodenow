# Visual QA Evidence

Store permanent screenshot evidence for AlfaCode visual tests in this directory.

## Required structure

```text
evidence/
└── <RUN-ID>/
    ├── WEB/
    │   └── <TEST-ID>-<WIDTH>x<HEIGHT>-<STATE>.png
    └── STANDALONE/
        └── <TEST-ID>-<WIDTH>x<HEIGHT>-<STATE>.png
```

## Mandatory rules

1. Create one run directory for each independent test run.
2. Store each screenshot under the exact target directory: `WEB` or `STANDALONE`.
3. Name each image using the exact scenario ID, viewport dimensions, and state.
4. Save screenshots as PNG files inside the repository. Do not rely on temporary chat/VS Code attachments or local files outside the repository.
5. Reopen every saved image and verify that it is valid and shows the intended application state.
6. Link every image from its scenario result in `../ALFACODE-VISUAL-TEST-REPORT.md` using a repository-relative Markdown link.
7. Do not record a visual scenario as `PASS` until every required image is saved, verified, and included in the same commit as the report.
8. Never overwrite evidence from an earlier run. A retest must use a new run ID.
9. Commit only evidence and report files belonging to that QA run. Do not commit application source or unrelated changes.
10. If permanent image storage is unavailable, record the exact limitation and use `BLOCKED` or `NEEDS HUMAN REVIEW`.

This directory intentionally contains no placeholder screenshots. Each image must come from an actual test execution.
