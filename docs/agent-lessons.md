# Agent lessons log

Every time a review, CI run or manual test catches an agent mistake, add one entry. If the same lesson appears twice, promote it into `AGENTS.md`, a prompt file or a CI check.

| Date       | What went wrong                                             | How it was caught | Fix added to the harness                                           |
| ---------- | ----------------------------------------------------------- | ----------------- | ------------------------------------------------------------------ |
| (example)  | Agent used client price in checkout                         | Review of PR #12  | Added API test "tampered price ignored" + hard rule 1 in AGENTS.md |
| 2026-12-08 | Accent text did not meet AA contrast on the page background | CI axe check      | Added badge contrast coverage for the light surface tokens         |
| 2026-12-17 | Folder moves left stale `.next/types`, typecheck failed     | `pnpm typecheck`  | Run `rm -rf .next && pnpm exec next typegen` after moving routes   |
