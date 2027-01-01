# V1 Quality Pass Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move jammr's copy, wiki entries and jam progressions into Markdown the owner can edit, and clear the small quality issues before V1.

**Architecture:** `content/` holds the Markdown. `src/content/` loads and validates it as plain data (no React). `src/learn/` renders it, filling placeholders from the current key and drawing the existing diagrams. Bad content throws, a test renders every file, and failing tests already block publishing.

**Tech Stack:** React 19, TypeScript, Vite 8 (`import.meta.glob`), `marked` 18, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2027-01-01-v1-quality-pass-design.md`

## Global Constraints

- `marked` is the only new dependency.
- Links stay inside jammr. External links, bare URLs and images in content are errors.
- Move existing copy word for word, except the Progressions opening line (Task 3).
- No test may assert content wording, entry length, or that a particular wiki entry exists.
- Errors name the file and say what to fix, in plain English.
- The app looks as it does now, apart from Task 5.
- Port 5173 may belong to another project and 5174 to the owner's jammr server. Never stop either.
- Before each commit: `npm test`, `npm run lint`, `npm run build`, `npm run format:check`, and `npm run e2e`.

## Review Focus

- Windows line endings or a quoted title in an edited file: reads the same as without (Task 2).
- A progression containing 7, a duplicate, or a typo such as `1,5,6,4`: an error naming the line, never a blank app (Task 2).
- A progression with no song, not four chords long, or an empty Minor section: jam and Learn page still work (Tasks 2, 3).
- A link to a renamed or deleted entry, from an entry or an info link: a failing test naming it (Tasks 3, 4).
- An old or mistyped Learn address: shows the first entry, as now (Task 3).

---

### Task 1: Tooling and unused code

**Files:**
- Modify: `playwright.config.ts`, `package.json`, `.prettierignore`, `.github/workflows/ci.yml`, `src/theory/notes.ts`, `src/theory/notes.test.ts`, `src/components/Fretboard/{Fretboard.tsx,types.ts,index.ts}`, `src/{theory,session,display}/index.ts`

- [ ] **Step 1:** In `playwright.config.ts` set `baseURL` and `webServer.url` to `http://localhost:4199`, `command` to `npm run build && npm run preview -- --port 4199 --strictPort`, and `reuseExistingServer: false`. Correct the comment: tests run against the built app.
- [ ] **Step 2:** Run `npm run e2e`. Expected: 45 passed, even with another app on 5173.
- [ ] **Step 3:** Add scripts `"format": "prettier --write ."` and `"format:check": "prettier --check ."`. Add `content`, `docs/superpowers` and `.superpowers` to `.prettierignore`. Add a "Formatting" CI step after Lint with the same `if`. Run `npm run format`, then `npm run format:check`. Expected: pass.
- [ ] **Step 4:** Delete `transpose` and its test. Remove the `Fretboard` props `className` and `tuning`, and the `Tuning` type; keep the string letters as a constant. Drop barrel exports that nothing outside the folder imports. Tests may import from the module file directly.
- [ ] **Step 5:** Run the full checks. Commit `Run e2e on the built app, check formatting, remove unused code`.

### Task 2: Progressions from Markdown

**Files:**
- Create: `content/progressions.md`, `src/content/parse.ts`, `src/content/parse.test.ts`, `src/content/progressions.ts`
- Modify: `src/session/jams.ts`, `src/session/jams.test.ts`, `src/session/index.ts`, `src/learn/Progressions.tsx`, `src/pages/LearnPage/LearnPage.test.tsx`

**Interfaces (produces):**
```ts
// parse.ts
export interface Progression { numbers: readonly number[]; feel: 'major' | 'minor'; song?: string }
export function parsePage(file: string, text: string): { fields: Record<string, string>; body: string };
export function parseProgressions(file: string, text: string): Progression[];
// progressions.ts
export const PROGRESSIONS: readonly Progression[];
```

- [ ] **Step 1: Write failing tests** in `parse.test.ts`:
```ts
expect(parsePage('a.md', '---\r\ntitle: "One: two"\r\norder: 2\r\n---\r\nHi\r\n'))
  .toEqual({ fields: { title: 'One: two', order: '2' }, body: 'Hi' });
expect(() => parsePage('a.md', 'Hi')).toThrow(/a\.md.*---/);

expect(parseProgressions('p.md', 'Intro text\n## Major\n- 1 5 6 4: With or Without You, U2\n- 1 4\n## Minor\n'))
  .toEqual([
    { numbers: [1, 5, 6, 4], feel: 'major', song: 'With or Without You, U2' },
    { numbers: [1, 4], feel: 'major' },
  ]);
it.each(['- 1 7', '- 1,5,6,4', '- : Song', '- 1 4\n- 1 4'])('refuses %j', (lines) =>
  expect(() => parseProgressions('p.md', `## Major\n${lines}`)).toThrow(/p\.md/));
expect(() => parseProgressions('p.md', '- 1 4')).toThrow(/## Major/);
expect(() => parseProgressions('p.md', '## Major')).toThrow(/at least one/);
```
- [ ] **Step 2:** Run `npx vitest run src/content`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement both parsers. Fields split at the first colon. Only lines starting `- ` are progressions; other text is ignored, so the file can carry notes. Errors quote the offending line.
- [ ] **Step 4:** Write `content/progressions.md` with a two-line explanation and the eight current progressions in their current order, with songs from `SONGS`. Load it with `import text from '../../content/progressions.md?raw'`.
- [ ] **Step 5:** Build `JAMS` from `PROGRESSIONS`. In `Progressions.tsx` filter by `feel`, show `song` in its cell (empty if none), render no table for an empty feel, and delete `SONGS`.
- [ ] **Step 6:** In `jams.test.ts` delete the pinned list, replace 40 with `JAM_KEYS.length * PROGRESSIONS.length`, and run the "near each other" test on the eight current progressions written in the test. In the Learn test, derive expected rows from `PROGRESSIONS`.
- [ ] **Step 7:** Run the full checks. Commit `Read the Let's jam progressions from Markdown`.

### Task 3: Wiki entries from Markdown

**Files:**
- Create: `content/learn/{number-system,progressions,caged-shapes,pentatonic-shapes,looper-method}.md`, `src/content/topics.ts`, `src/learn/fill.ts`, `src/learn/fill.test.ts`, `src/learn/Markdown.tsx`, `src/learn/Markdown.test.tsx`, `src/learn/visuals.tsx`, `src/learn/visuals.test.tsx`, `src/content/content.test.tsx`
- Modify: `src/learn/TopicLinks.tsx`, `src/components/InfoLink/InfoLink.tsx`, `src/pages/LearnPage/*`, `src/routing/*`, `src/App.test.tsx`, `e2e/learn.spec.ts`, `package.json`
- Delete: `src/learn/topics.ts`, the five topic components, `src/learn/chordsFor.ts`

**Interfaces:**
- Consumes: `parsePage`, `PROGRESSIONS`.
- Produces:
```ts
// topics.ts
export interface Topic { slug: string; title: string; order: number; body: string }
export function parseTopics(files: Record<string, string>): Topic[]; // path -> text
export const TOPICS: readonly Topic[];
// fill.ts
export function fill(text: string, key: string): string;
// Markdown.tsx
export function Markdown(props: { text: string; tonic: string }): ReactElement;
// visuals.tsx: name as written between the braces
export const VISUALS: Record<string, ComponentType<{ tonic: string }>>;
```

Placeholders, shown for C:

| Placeholder | Gives |
| --- | --- |
| `{{key}}`, `{{major}}`, `{{minor}}`, `{{minor-root}}` | `C / Am`, `C`, `Am`, `A` |
| `{{chords 1 5 6 4}}`, `{{numbers 1 5 6 4}}` | `C–G–Am–F`, `I–V–vi–IV` |
| `{{key-up}}`, `{{chords-up 1 5 6 4}}` | the same two frets higher: `D / Bm`, `D–A–Bm–G` |
| `{{shape1-frets}}`, `{{shape4-frets}}` | `5 to 8`, `12 to 15` |
| `{{lower-shape}}`, `{{upper-shape}}`, `{{upper-fret}}` | `1`, `4`, `12` |

Visuals, alone on a line: `{{diagram key-chords}}`, `{{diagram caged-shapes}}`, `{{diagram pentatonic-shapes}}`, `{{progressions major}}`, `{{progressions minor}}`.

- [ ] **Step 1: Write failing tests.**
  - `fill.test.ts`: every row above for C; in all 12 keys, `{{shape1-frets}}` starts on the minor root on string 6 and ends on the major root, `{{shape4-frets}}` likewise on string 5, and `{{upper-fret}}` on string 1 is the highest fret of `diagonalExtension(key, lower)`; `{{chrods 1}}` and `{{chords 7}}` throw quoting the placeholder.
  - `topics` (in `content.test.tsx`): sorts by `order` then title; throws naming the file for a missing title, a non-numeric order, or a file name outside `/^[a-z0-9-]+\.md$/`.
  - `Markdown.test.tsx`: `[x](<slug>.md)` and `[x](learn/<slug>.md)` give `#/learn/<slug>`, using `TOPICS[0].slug`; `#/` and `#/jam` pass through; `nope.md`, `https://example.com`, a bare URL and an image each throw; a visual line draws between the text either side of it.
  - `content.test.tsx`: `it.each(TOPICS)` renders in all 12 keys without throwing, leaves no `{{`, and every link starts `#/`.
  - `visuals.test.tsx`: move the diagram facts from `LearnPage.test.tsx` (dots sound the right notes, captions match roots, six chords of G, progression rows). Drop tests of wording, word counts and block order.
- [ ] **Step 2:** Run `npx vitest run src/learn src/content`. Expected: FAIL.
- [ ] **Step 3:** `npm install marked`. Implement the modules. Load entries with `import.meta.glob('../../content/learn/*.md', { query: '?raw', import: 'default', eager: true })`. `Markdown` fills placeholders, splits at visual lines, and renders text parts with `marked` (rewriting link tokens through `walkTokens`) and visuals as components. Text parts use `dangerouslySetInnerHTML`; comment that the content is the repo's own.
- [ ] **Step 4:** Move the copy into the five files, keeping addresses, titles and order. The Progressions opening becomes: "Let’s jam picks from these progressions, with one chord to a bar. Here they are in {{key}}." Adjust `.learn-page__content >` selectors for the new wrappers so spacing is unchanged.
- [ ] **Step 5:** `LearnPage` finds its topic in `TOPICS`, falling back to the first. `parseHash('#/learn')` returns topic `''`. `InfoLink` takes `topic: string`.
- [ ] **Step 6:** In `App.test.tsx` take titles and slugs from `TOPICS`. In `e2e/learn.spec.ts` visit whichever info links the jam page has, reading each `href`, and compare headings with that entry's menu text. The scroll test uses the first two menu links and a 200px-high window. Drop the check that an entry mentions the key.
- [ ] **Step 7:** Compare each entry with `main` by screenshot at 1280px. Expected: same text and spacing except the Progressions opening.
- [ ] **Step 8:** Run the full checks. Commit `Write Learn entries in Markdown`.

### Task 4: Home page and labels from Markdown

**Files:**
- Create: `content/home.md`, `content/labels.md`, `src/content/pages.ts`
- Modify: `HomePage.tsx`, `JamPage.tsx`, `LearnPage.tsx`, `JamButtons.tsx`, `KeyPicker.tsx`, `ChordPalette.tsx`, `ChordStrip.tsx`, `SoloNeck.tsx`, `src/App.test.tsx`, `src/content/content.test.tsx`

**Interfaces:**
- Consumes: `parsePage`, `fill`, `Markdown`, `TOPICS`.
- Produces:
```ts
export function pickFields<K extends string>(file: string, fields: Record<string, string>, names: readonly K[]): Record<K, string>;
export const HOME: Record<'title' | 'tagline' | 'learn-heading', string> & { body: string };
export const LABELS: Record<LabelName, string>;
```

`labels.md` fields and values:

| Field | Value |
| --- | --- |
| `lets-jam`, `custom-jam`, `back-to-jam` | Let's jam, Custom jam, Back to jam |
| `jam-title` | Jam in {{key}} |
| `key`, `chords`, `solo`, `neck` | Key, Chords, Solo, Neck |
| `edit-chords`, `add-chord` | Edit chords, Add chord |
| `no-chords`, `no-chords-editing` | Press Edit chords to add some. / Add chords with the picker above. |
| `credit` | Based on Dustin Hofsess’s approach, in jammr’s own words. |
| `key-info`, `chords-info`, `solo-info` | number-system, caged-shapes, pentatonic-shapes |

- [ ] **Step 1: Write failing tests** in `content.test.tsx`: `pickFields('x.md', {}, ['key'])` throws `/x\.md.*key/`; an unknown field also throws, so a misspelt name is caught; `HOME.body` passes the same render checks as the entries; each `*-info` label is a slug in `TOPICS`; `fill` accepts every label.
- [ ] **Step 2:** Run `npx vitest run src/content`. Expected: FAIL.
- [ ] **Step 3:** Implement `pages.ts`, write both files, and replace the strings in the components. `jam-title` goes through `fill`.
- [ ] **Step 4:** Replace wording in `App.test.tsx` and the component tests with `HOME` and `LABELS` values, or test ids.
- [ ] **Step 5:** Run the full checks. Commit `Move home page copy and labels into Markdown`.

### Task 5: Phone layout, tab icon and page titles

**Files:**
- Create: `public/favicon.svg`, `src/pages/usePageTitle.ts`
- Modify: `index.html`, `ChordStrip.css`, the three pages, `src/App.test.tsx`, `e2e/layout.spec.ts`

**Interfaces (produces):** `usePageTitle(title?: string): void` sets `document.title` to `<title> · jammr`, or `jammr` with no title.

- [ ] **Step 1: Write failing tests.** E2E: at 390px wide with FOUR and the picker open, `scrollWidth` is at most 390, every card button lies inside its card and is at least 32px wide. Unit: the title is `jammr` at home, `${TOPICS[0].title} · jammr` on that entry, and follows a key change on the jam page.
- [ ] **Step 2:** Run both. Expected: FAIL.
- [ ] **Step 3:** One chord card per row below 480px. Add the hook to each page. Draw a simple icon in the accent blue `#2b6cb0`: a fretboard corner with one dot, readable at 16px. Link it from `index.html` as `/favicon.svg`; Vite makes the path relative.
- [ ] **Step 4:** Run the full checks, and confirm `grep -E '(src|href)="/' dist/index.html` finds nothing. Commit `Fix phone chord cards, add tab icon and page titles`.

### Task 6: Editing guide and docs

**Files:**
- Create: `content/README.md`
- Modify: `README.md`, `docs/spec.md`

- [ ] **Step 1:** Write `content/README.md` for the owner, about one page, no code knowledge assumed: which file holds what; editing on GitHub through a pull request and checking its staging link; adding, renaming and deleting an entry; links; progressions; the placeholder and visual tables from Task 3; what an error looks like in the failed check. Note that the Progressions entry talks about particular progressions, so reread it after changing the list.
- [ ] **Step 2:** Try the guide: add `content/learn/test-entry.md` with a link and a placeholder, confirm it appears in both menus and all checks pass, then delete it. Break a link, confirm the failure names the entry, and restore it.
- [ ] **Step 3:** In `README.md` replace the "five parts" status line, link the guide, and list `marked` and the new scripts. In `docs/spec.md` point to `content/progressions.md` instead of the progression table, and drop the word limit and "at most two diagrams".
- [ ] **Step 4:** Run the full checks. Commit `Add the content editing guide`.
