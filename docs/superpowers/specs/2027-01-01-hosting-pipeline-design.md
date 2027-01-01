# Hosting and deployment pipeline: design

## Intent

Merging to `main` publishes jammr to GitHub Pages. Each pull request gets its own staging
copy, so changes can be tried in a browser before they go live.

## Goals

- Live site at `https://matt2802.github.io/jammr/`, updated on every merge to `main`.
- A staging copy per PR at `https://matt2802.github.io/jammr/pr-preview/pr-<number>/`, updated
  on every push to the PR, linked in a PR comment, and removed when the PR closes.
- Nothing deploys unless unit tests, lint, build and Playwright all pass.

## Non-goals

- Custom domain, release versioning, rollback tooling, or analytics.
- Private staging: the repo and every staging copy are public.

## Must not happen

- A live deploy deletes open PR copies, or a PR deploy changes the live site.
- A PR from a fork publishes to the site.

## Approaches

- **A. `gh-pages` branch with a folder per PR (chosen by Matt).** Simple, with no extra tokens.
  Adds a branch of built files that grows slowly.
- **B. Rebuild `main` and every open PR on each deploy.** No extra branch, but slower, and one
  broken PR can block the live deploy.
- **C. Second repo for staging.** Full separation, but needs another repo and an access token.

## Design

**App.** Set `base: './'` in `vite.config.ts`, so one build works from any folder. Routes are
`#/` links, so no 404 fallback is needed.

**Workflow.** One `ci.yml` replaces `checks.yml` and `playwright.yml`, keeping their steps. A
second, `remove-preview.yml`, holds the `remove-preview` job. GitHub runs no `pull_request`
workflows for a PR with merge conflicts, so a copy of a PR closed that way is deleted by hand.
`pull_request_target` would cover it, but GitHub blocks that event on public repos by default.

| Job              | Runs on                                   | Does                                                              |
| ---------------- | ----------------------------------------- | ----------------------------------------------------------------- |
| `checks`         | PR open/update, push to `main`            | Unit tests, lint, build; uploads `dist`                           |
| `e2e`            | PR open/update, push to `main`            | Playwright                                                        |
| `deploy-live`    | Push to `main`, after both pass           | Publishes `dist` to the root of `gh-pages`, keeping `pr-preview/` |
| `deploy-preview` | Same-repo PR open/update, after both pass | Publishes `dist` to the PR's folder and comments the link         |
| `remove-preview` | Same-repo PR closed without conflicts     | Deletes the PR's folder                                           |

**Concurrent deploys.** Deploys never force-push `gh-pages`; they retry on top of the latest
version. Runs for the same PR share a concurrency group, so a newer push or a close cancels
the older run. There is no group shared across PRs, because GitHub drops queued runs from a
group and could lose a cleanup.

**Re-runs.** `deploy-live` stops if a newer run on `main` has already succeeded, and
`deploy-preview` stops unless the PR is open and the run is for its latest commit, so re-running an
old run can't replace a newer copy or bring back a removed one.

**Permissions.** Read-only by default. Only the deploy and remove jobs can write to the repo
contents, and only the preview jobs can write PR comments.

**Docs.** The README gains the live link and a short section on how deploys work.

## Calls made while writing this up

- Use `JamesIves/github-pages-deploy-action` and `rossjrw/pr-preview-action` instead of custom
  git scripts, each pinned to a full commit SHA because they get write access.
- Drop the unused `master` triggers.

## One-off setup

After the first deploy creates `gh-pages`, set Settings > Pages to deploy from `gh-pages`, `/ (root)`.
Links return 404 until then.

Optional: a branch protection rule on `main` requiring `checks` and `e2e`.

## Done when

- The PR for this work has a working staging link, including a `#/learn/...` deep link.
- After merge, the live site works and that PR's folder is gone.
- A live deploy made while another PR is open leaves that PR's copy working.

## Left to the builder

Step-level workflow details, action versions, and README wording.
