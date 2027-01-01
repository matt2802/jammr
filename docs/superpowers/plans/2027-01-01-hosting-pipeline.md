# Hosting Pipeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish jammr to GitHub Pages on merge to `main`, with a staging copy for each PR.

**Architecture:** One build with relative asset paths works from any folder. One workflow tests, then publishes that build to the `gh-pages` branch: the root for live, `pr-preview/pr-<number>/` for each PR. A second workflow removes a PR's copy when it closes.

**Tech Stack:** Vite, GitHub Actions, GitHub Pages.

**Spec:** `docs/superpowers/specs/2027-01-01-hosting-pipeline-design.md`

## Global Constraints

- Nothing deploys unless unit tests, lint, build and Playwright all pass.
- Never force-push `gh-pages`. A live deploy never touches `pr-preview/`.
- PRs from forks never deploy.
- The workflow token is read-only except in the deploy and remove jobs.
- Third-party actions are pinned to a full commit SHA, with the version in a comment.
- No new npm dependencies.
- Work on the `hosting-pipeline` branch. Ask Matt before pushing. Never merge a PR yourself.
- Commit messages end with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.

## Review Focus

1. Assets requested from the domain root give a blank page on Pages while tests stay green (Task 1, and the build guard in Task 2).
2. A live deploy while another PR is open must leave that PR's copy working (Task 3, step 6).
3. Closing a PR mid-deploy must not leave its copy behind (Task 2: shared concurrency group).
4. Closing a PR that never deployed must not fail or change the live site (Task 3, step 5).
5. A failing test must block the deploy (Task 3, step 5).

## Changed during review

`remove-preview` lives in its own workflow, `.github/workflows/remove-preview.yml`, on `pull_request: closed`. It first shipped on `pull_request_target`, to cover PRs closed with merge conflicts, but GitHub blocks that event on public repos by default and the workflow never started. Copies of PRs closed with conflicts are deleted by hand.

## Files

| File                                             | Change                           |
| ------------------------------------------------ | -------------------------------- |
| `vite.config.ts`                                 | Relative base path               |
| `.github/workflows/ci.yml`                       | New: tests and deploys           |
| `.github/workflows/remove-preview.yml`           | New: removes a closed PR's copy  |
| `.github/workflows/checks.yml`, `playwright.yml` | Deleted; steps move to `ci.yml`  |
| `README.md`                                      | Live link and deployment section |

---

### Task 1: Build that runs from a subfolder

**Files:** Modify `vite.config.ts`

**Produces:** `dist/` whose `index.html` refers to assets as `./assets/...`.

- [ ] **Step 1: Show the current build fails the check**

  Run: `npm run build && ! grep -E '(src|href)="/' dist/index.html`
  Expected: FAIL, printing the `/assets/...` lines.

- [ ] **Step 2: Add `base: './'` to the config in `vite.config.ts`**, with a comment saying the same build is served from `/jammr/` and from PR folders.

- [ ] **Step 3: Re-run the step 1 command.** Expected: PASS, no lines printed.

- [ ] **Step 4: Try it in a subfolder**

  Copy `dist` to `<scratchpad>/site/jammr/pr-preview/pr-1/`, serve `<scratchpad>/site` with `python3 -m http.server 8099`, and use Playwright to open `/jammr/pr-preview/pr-1/` and `/jammr/pr-preview/pr-1/#/learn/caged-shapes`.
  Expected: both render content, with no failed requests except a possible `favicon.ico`.

- [ ] **Step 5: Run `npm test`, `npm run lint` and `npm run e2e`.** Expected: all pass.

- [ ] **Step 6: Commit** `vite.config.ts`: "Build with relative asset paths"

### Task 2: Workflow and README

**Files:** Create `.github/workflows/ci.yml`. Delete `.github/workflows/checks.yml` and `.github/workflows/playwright.yml`. Modify `README.md`.

**Consumes:** `dist/` from Task 1.

- [ ] **Step 1: Create `ci.yml` with this header**

```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
    types: [opened, reopened, synchronize, closed]
permissions:
  contents: read
# A newer push to a PR, or closing it, cancels that PR's older run. Runs on main are never cancelled midway.
concurrency:
  group: ci-${{ github.event.pull_request.number || github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
```

- [ ] **Step 2: Move the existing jobs in as `checks` and `e2e`**

  Keep every step and timeout. Add `if: github.event.action != 'closed'` to both jobs. At the end of `checks`, add:

```yaml
# Root-relative paths would load nothing on GitHub Pages.
- name: Check asset paths are relative
  run: |
    if grep -E '(src|href)="/' dist/index.html; then exit 1; fi
- uses: actions/upload-artifact@v7
  with:
    name: dist
    path: dist/
    retention-days: 7
```

- [ ] **Step 3: Add the deploy jobs**

```yaml
deploy-live:
  if: github.event_name == 'push'
  needs: [checks, e2e]
  runs-on: ubuntu-latest
  timeout-minutes: 10
  permissions:
    contents: write
  steps:
    - uses: actions/checkout@v7
    - uses: actions/download-artifact@v8
      with:
        name: dist
        path: dist
    - uses: JamesIves/github-pages-deploy-action@fa24774553152dd7873cd16ebd8d959b010c5445 # v4.9.0
      with:
        folder: dist
        branch: gh-pages
        clean-exclude: pr-preview
        force: false
        git-config-name: github-actions[bot]
        git-config-email: 41898282+github-actions[bot]@users.noreply.github.com

deploy-preview:
  if: >-
    github.event_name == 'pull_request' && github.event.action != 'closed' &&
    github.event.pull_request.head.repo.full_name == github.repository
  needs: [checks, e2e]
  runs-on: ubuntu-latest
  timeout-minutes: 10
  permissions:
    contents: write
    pull-requests: write
  steps:
    - uses: actions/checkout@v7
    - uses: actions/download-artifact@v8
      with:
        name: dist
        path: dist
    - uses: rossjrw/pr-preview-action@873417d2df72380da1f3978378fb58560bcde976 # v1.8.2
      with:
        action: deploy
        source-dir: dist
        qr-code: false
        git-config-name: github-actions[bot]
        git-config-email: 41898282+github-actions[bot]@users.noreply.github.com
```

Add `remove-preview` with the same action, permissions, timeout and git identity. It has no `needs` or download step, its condition uses `github.event.action == 'closed'`, and it passes `action: remove` without `source-dir`.

- [ ] **Step 4: Delete the two old workflow files**

- [ ] **Step 5: Lint the workflow**

  Run: `npx prettier --check .github/workflows/ci.yml`, then `actionlint` (not installed: ask Matt before `brew install actionlint`, or skip and rely on Task 3).
  Expected: no errors.

- [ ] **Step 6: Update `README.md`**

  Put the live link, `https://matt2802.github.io/jammr/`, under the opening line. Add a "Deployment" section after "Development" covering: merges to `main` go live once tests pass; each PR gets a copy at `/pr-preview/pr-<number>/`, linked in a comment and removed on close; fork PRs are tested but not deployed; Pages serves the `gh-pages` branch, which is generated and shouldn't be edited by hand.

- [ ] **Step 7: Commit:** "Deploy to GitHub Pages from CI, with a staging copy per PR"

### Task 3: Prove it on GitHub

No files change unless a check fails. Steps 2 and 4 are Matt's.

- [ ] **Step 1: With Matt's OK, push and open the PR.** Expected: `checks`, `e2e` and `deploy-preview` pass; `deploy-live` is skipped; a comment links to the staging copy.
- [ ] **Step 2 (Matt): Set Settings > Pages to deploy from `gh-pages`, `/ (root)`.**
- [ ] **Step 3: Open the staging link and its `#/learn/caged-shapes` link in Playwright.** Expected: both render.
- [ ] **Step 4 (Matt): Merge the PR.** Expected: the live site renders, and the PR's folder is gone from `gh-pages`.
- [ ] **Step 5: With Matt's OK, open a throwaway PR with a failing unit test, then close it.** Expected: no deploy job runs, `remove-preview` passes, and the live site is unchanged. Delete the branch.
- [ ] **Step 6: On the next two real PRs, merge one while the other is open.** Expected: the open PR's copy still renders. Until then, report this check as outstanding.
