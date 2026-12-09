# AGENTS.md: leeroy-board

Read this before changing anything. This repository is public, and a merge to `master` deploys production. The rules of record are `CONTRIBUTING.md`, `.github/pull_request_template.md` and `docs/runbooks/`; this file only points at them and states the limits for automated agents.

## What this is
The Leeroy board: the site on Cloudflare Pages, one Worker and Durable Object plus D1 (`infrastructure/`), and the tests (`tests/`). Production is https://leeroy.party and https://api.leeroy.party. The Cloudflare account belongs to a friend of the owner and is on the Free plan, so every push, preview and merge is metered.

## Build and test
- Unit tests: `node --test "tests/unit/*.test.mjs"`.
- Stamps: run `node tools/stamps.mjs --write` before committing any js, scenes or css change. CI runs `node tools/stamps.mjs --check` and fails on stale `?v=` stamps. Use an LF checkout.
- Legal pages: `node tools/render-legal.mjs --check` (also run by CI).
- Back-end changes (anything under `infrastructure/`) need a test in `tests/api` or `tests/unit`. A back-end PR without one is not merged.
- Tests make no AI calls. Discord interactions cannot be tested in a preview.
- The API, browser and layout suites and the preview run in CI only on a PR carrying the label `ci-full`. Do not trigger them to "check" a push.
- There is no linter or formatter configured; do not add one in an unrelated change.

## Gates before a push or merge
- Run the owner's Cloudflare meter first. The publisher runs it before every push and again before every merge; a merge never happens while a deploy or full run is in flight. A stop from the meter holds all pushes and merges until 00:00 UTC.
- The daily budget (`.github/cf-budget.json`, UTC day): 3 preview spin-ups and 2 deploying merges, under 2,000 Worker requests in total. CI refuses a job past it. Re-read the file before quoting numbers.
- One branch and one pull request per change; one open PR per contributor.
- The PR states a risk rating 0 to 10, its evidence and its rollback (template: `.github/pull_request_template.md`).
- The gate is the bot comment `### Preview tests: passed (<sha7>)` for the head commit, not the status checks (a skipped job satisfies a required check). Rating 0 to 5 merges after that comment; 6 or higher waits for the owner's decision on who merges.
- A change visible to users merges with its switch off (`docs/runbooks/flags.md`); only the owner turns a flag on.

## Never
- Never add or remove the labels `ci-full` or `cf-budget-override`: they are reserved for the owner. Never run a workflow by hand. A label change on a PR starts a run.
- Never edit `.github/workflows/*`. Propose a workflow change in an issue.
- Never rewrite history: no force-push, no amend of a pushed commit, no `--admin` merge.
- Never commit secrets, real ids, or the real `database_id` in `infrastructure/wrangler.toml` (it ships as zeros and CI patches it).
- Never put a secret, a Discord id, a friend's message or a friend's address in code, copy, a commit, a PR body, a comment or CI output. Everything here is world-readable. Names alone are not private.
- Never create, delete or prune anything in the Cloudflare account by hand.
- Never read a credential file, a `.env` or `.dev.vars`; note its path and move on.

## Decisions live in
`CONTRIBUTING.md`, `README.md`, `docs/runbooks/` (`ci-minutes.md`, `preview-d1-limit.md`, `visual-baselines.md`, `flags.md`, `rollback.md`), the PR template and PR descriptions.

## Who does what
- Codex: issues, projects, labels, milestones, triage, release notes, repository metadata, and cleanup proposals.
- Claude Code: planning, building and the gates; every push or merge goes out through its publisher with the meter first.
- One writer per branch (the issue assignee). Never merge another agent's branch without the gates above.
- Stop and hand the decision to the owner when only he can decide: GitHub settings and branch protection, making or deleting a repository, deleting a remote branch, tag or release, installing software, spending money, opening an account.
