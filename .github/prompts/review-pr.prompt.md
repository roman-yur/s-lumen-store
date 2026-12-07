---
description: Independent review of the current diff
---
Review the current changes as a skeptical senior engineer who did not write them.
Check against the AGENTS.md hard rules and docs/SPEC.md. Focus on: client-trusted prices, PII in Sanity, leaked env vars, webhook signature handling, missing tests, caching bugs, accessibility, German copy errors.
Output: a list of concrete problems with file:line, severity (blocker / should-fix / nit), and a suggested fix. Do not rewrite the code and do not praise.
