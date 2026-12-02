---
inclusion: always
---

# Technical constraints

Use a browser-run TypeScript app with pure normalization and replay logic, IndexedDB for persisted workspace state, and Playwright for browser verification. Keep runtime inspection data on-device. Use transactions for source import and correction writes. Keep stable semantic output independent of ordering, row position, and ingest time.

npm test runs the noninteractive unit and integration suite from the workspace root. Put browser checks behind npm run test:browser. Include the four-row synthetic case and every row permutation. Verify original source positions separately from semantic replay output. Record observed outcomes and exit status before checking off verification tasks.
