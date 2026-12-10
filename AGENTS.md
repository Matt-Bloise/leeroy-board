# AGENTS.md: leeroy-board

Read this before changing anything. This repository is public, and a merge to `master` deploys production unless every changed file matches the `paths-ignore` list of `.github/workflows/deploy-cloudflare.yml` (docs and most tests do; a Markdown-only merge does not deploy) or the daily Cloudflare budget gate refuses the deploy (the merge stays on master and production stays behind until the next deploy, `.github/workflows/deploy-cloudflare.yml:85-87,127`). The rules of record are `CONTRIBUTING.md`, `.github/pull_request_template.md` and `docs/runbooks/`; this file only points at them and states the limits for automated agents.

## What this is
The Leeroy board: the site on Cloudflare Pages, one Worker and Durable Object plus D1 (`infrastructure/`), and the tests (`tests/`). Production is https://leeroy.party and https://api.leeroy.party. The Cloudflare account is on the Free plan.

## Build and test
- Unit tests, in CI's order: Node 22, `npm ci` in `tests/` (the unit tests import `yaml` from there), then `node --test "tests/unit/*.test.mjs"` from the repository root.
- Stamps: run `node tools/stamps.mjs --write` before committing any js, scenes or css change. CI runs `node tools/stamps.mjs --check` and fails on stale `?v=` stamps. Use an LF checkout.
- Legal pages: `node tools/render-legal.mjs --check` (also run by CI).
- Back-end changes (anything under `infrastructure/`) need a test in `tests/api` or `tests/unit`. A back-end PR without one is not merged.
- Tests make no AI calls. Discord interactions cannot be tested in a preview.
- The light jobs run on a pull request from this repository (not on a plain branch push): `unit`, `stamps`, `scope`, and `visual` when `tools/ci-scope.mjs` reports `site_changed`. The PR preview, the API suite and the browser and layout suites run only on a PR carrying the label `ci-full`, and the browser and layout jobs are skipped when `tools/ci-scope.mjs` finds no site file, tooling, workflow or dependency change; a change to deploy config alone (`infrastructure/wrangler*`) also sets `site_changed`, so those jobs run. Scheduled workflows (nightly production checks, cross-engine QA, the daily production probe) run on their own against production. Do not trigger any of them to "check" a push.
- There is no linter or formatter configured; do not add one in an unrelated change.

## Gates before a push or merge
- Budget before you push: read `docs/runbooks/cloudflare-requests.md`. When a daily budget is used up, or one more unit would not fit under the 2,000-request ceiling, no further push or merge that touches Cloudflare happens until 00:00 UTC. Never merge while a deploy or a full run is in flight. Publishing (push, pull request, merge) is handed to the owner.
- The daily budget (`.github/cf-budget.json`, UTC day): 3 preview spin-ups and 2 deploying merges, under 2,000 Worker requests in total. CI counts only spin-ups and production deploys (through GitHub) and refuses those jobs past the budget; it does not measure the aggregate of Worker requests across all tooling, which the 2,000 ceiling counts (the API and crawl jobs measure their own), so a green budget check is not evidence of remaining request capacity. Re-read the file before quoting numbers.
- One branch and one pull request per change; one open PR per contributor.
- The PR states a risk rating 0 to 10, its evidence and its rollback (template: `.github/pull_request_template.md`).
- The gate is the bot comment `### Preview tests: passed (<sha7>)` for the head commit, authored by `github-actions[bot]` and containing `<!-- preview-tests -->` (a similar comment from anyone else does not count; `docs/runbooks/ci-minutes.md`), not the status checks (a skipped job satisfies a required check). Rating 0 to 5 merges after that comment; 6 or higher waits for a manual merge by the owner after review. The rating is computed from the changed paths first and only ever raised (`CONTRIBUTING.md`, `.github/pull_request_template.md`).
- A change visible to users merges with its switch off (`docs/runbooks/flags.md`); only the owner turns a flag on.

## Never
- Never add or remove the labels `ci-full` or `cf-budget-override`: they are reserved for the owner. Never run a workflow by hand. A label change on a PR starts a run.
- Never edit `.github/workflows/*`. Propose a workflow change in an issue.
- Never rewrite history: no force-push, no amend of a pushed commit, no `--admin` merge.
- Never commit secrets, real ids, or the real `database_id` in `infrastructure/wrangler.toml` (it ships as zeros and CI patches it).
- Never put a secret, a Discord id, a friend's message or a friend's address in code, copy, a commit, a PR body, a comment or CI output. Everything here is world-readable. No first names or Discord ids in code or copy (`CONTRIBUTING.md`).
- Never create, delete or prune anything in the Cloudflare account by hand.
- Never read a credential file, a `.env` or `.dev.vars`; note its path and move on.

## Decisions live in
`CONTRIBUTING.md`, `README.md`, `docs/runbooks/` (`ci-minutes.md`, `preview-d1-limit.md`, `visual-baselines.md`, `flags.md`, `rollback.md`), the PR template and PR descriptions.

## Who does what
- Codex: issues, projects, labels, milestones, triage, release notes, repository metadata, and cleanup proposals.
- Claude Code: planning, building and the gates; pushes and merges follow the budget gates above and are handed to the owner.
- One writer per branch (the issue assignee). Never merge another agent's branch without the gates above.
- Stop and hand the decision to the owner when only he can decide: GitHub settings and branch protection, making or deleting a repository, deleting a remote branch, tag or release, installing software, spending money, opening an account.
