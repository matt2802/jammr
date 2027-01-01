# Simplify jammr Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cut jammr back to a quick-start jam page covering the three looper-method concepts, plus a small Learn wiki.

**Architecture:** One in-memory session (major tonic + numbered chords) sits above three hash-routed views: home, jam and Learn. Existing CAGED solving and the `<Fretboard>` SVG are kept. The filterable pentatonic board becomes a solo neck with shaded zones, roots and arrows, plus three optional scale highlights.

**Tech Stack:** React 19, TypeScript, Vite, Vitest + React Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2027-01-01-simplify-jammr-design.md`

## Global Constraints

- No new runtime dependencies. Nothing is written to browser storage.
- Numbers always count from the major key: in C / Am, Am is vi.
- Keep existing `data-testid` names unless a task changes them.
- Learn text is original, credits Dustin Hofsess's approach, links to `https://www.dustinhofsess.com/newsletter-archive/volume4`, and does not teach basics such as how to play a G chord.
- Before every commit: `npm test`, `npm run lint` and `npm run build` pass. Before every PR: `npm run e2e` passes too.
- One branch and PR per section below. Branch from `main`, or from the previous section's branch if it isn't merged yet. Never merge a PR yourself.
- Commit messages end with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.

## Review Focus

1. Reloading on the jam page shows a fresh four-chord jam, not an empty page (Task 5).
2. An empty custom jam stays empty after visiting Learn; it isn't replaced by a random one (Task 5).
3. Changing key with repeated chords transposes every slot and clears nudges (Task 2).
4. "Let's jam" while editing closes the picker and clears old nudges (Task 4).
5. Unknown or partial addresses land somewhere useful, never on a blank page (Task 5).

## Files

| File | Responsibility |
| --- | --- |
| `src/theory/*` | Lose the major/minor key setting; gain `triadsForNumbers`, `diagonalArrow` |
| `src/session/jams.ts` | Progression list and random choice |
| `src/session/reducer.ts`, `types.ts` | Jam state |
| `src/routing/useHashRoute.ts` | Address → view |
| `src/pages/{HomePage,JamPage,LearnPage}/` | The three views |
| `src/components/KeyPicker/`, `SoloNeck/`, `InfoLink/` | New pieces of the jam page |
| `src/learn/` | Topic list and topic content |
| Removed | `parseChord`, `inferKey`, `chordTones`, `SetupBar`, `PentatonicBoard` and their tests |

---

## PR 1: Strip back (`simplify-1-strip-back`)

### Task 1: Remove typed entry, chord-tone highlights and filters

**Files:**
- Delete: `src/theory/{parseChord,inferKey,chordTones}.ts` and their tests; `e2e/progression-entry.spec.ts`
- Modify: `src/theory/{index,types,diatonic}.ts`, `src/session/{types,reducer,index}.ts`, `src/components/{SetupBar,ChordStrip,PentatonicBoard,Fretboard}/*`, `src/App.test.tsx`

**Interfaces:**
- Produces: `Session` without `pentatonicFilters` and `chordToneDegrees`; `DiatonicTriad` without `outOfKey`; `FretPosition` without `wedges` and `rings`.

- [ ] **Step 1: Commit the approved spec and this plan** on the new branch.
- [ ] **Step 2: Write failing tests**

```tsx
// SetupBar.test.tsx
it('offers no typed chord entry', () => {
  const { container } = renderWithSession(<SetupBar />);
  expect(container.querySelector('[data-testid="entry-chords"]')).toBeNull();
  expect(container.querySelector('[data-testid="key-select"]')).not.toBeNull();
});
// PentatonicBoard.test.tsx
it('has no controls', () => {
  const { container } = renderWithSession(<PentatonicBoard />);
  expect(container.querySelectorAll('button')).toHaveLength(0);
});
```

- [ ] **Step 3: Run** `npm test -- SetupBar PentatonicBoard`. Expected: both new tests FAIL.
- [ ] **Step 4: Remove the features.** Delete the files above and every export, action, prop, style and test that exists only for them, including `loadProgression`, `UnplacedTriad`, `wedgePath` and the ⚠ marker. In `diatonic.ts`, `triadQuality` returns `TriadQuality | 'diminished'`. Until Task 7, `PentatonicBoard` always shows boxes 1 and 4 as dots over the faint scale.
- [ ] **Step 5: Run** `grep -rnE "parseChord|inferKey|chordTone|outOfKey|wedge|pentatonicFilter" src e2e`. Expected: no matches. Then run the full checks.
- [ ] **Step 6: Commit** `refactor: remove typed chords, chord-tone highlights and board filters`

### Task 2: One major tonic per session, with a paired key picker

**Files:**
- Create: `src/components/KeyPicker/{KeyPicker.tsx,KeyPicker.test.tsx,index.ts}`, `src/display/keyLabel.ts`, `src/display/keyLabel.test.ts`
- Modify: `src/theory/{keys,diatonic,pentatonic,fretboard,caged,types,index}.ts` and tests, `src/session/*`, `src/App.tsx`, components that use them
- Delete: `src/components/SetupBar/`

**Interfaces:**
- Produces, all without a `KeyQuality` argument:
  - `diatonicTriads(key: string): DiatonicTriad[]`
  - `triadsForNumbers(key: string, numbers: readonly number[]): DiatonicTriad[]`; throws on a number outside 1–6
  - `pentatonicNotes(key)`, `pentatonicBoard(key)`, `boxWindow(key, shape)`, `landmarkBox(key, shape)`, `diagonalExtension(key, shape)`
  - `cagedTargets(keyPc)`, `positionCount(keyPc)`, `defaultPosition(keyPc)`, `stepPosition(index, delta, keyPc)`
  - `gripChoices(chord, keyPc, index, override?)`, `gripsForProgression(progression, keyPc, index, overrides?)`
  - `BoardTone.root: 'major' | 'minor' | null`, replacing `isRoot`
  - `keyLabel(key: string): string`
- Removes: `KeyQuality`, `MINOR_KEYS`, `relativeMajor`, `tonicFor`, `Session.quality`, `setQuality`.

- [ ] **Step 1: Write failing tests**

```ts
// keyLabel.test.ts
expect(MAJOR_KEYS.map(keyLabel)).toEqual([
  'C / Am', 'Db / Bbm', 'D / Bm', 'Eb / Cm', 'E / C#m', 'F / Dm',
  'F# / D#m', 'G / Em', 'Ab / Fm', 'A / F#m', 'Bb / Gm', 'B / G#m',
]);
// diatonic.test.ts
expect(triadsForNumbers('G', [6, 4, 1, 5]).map((t) => t.root)).toEqual(['E', 'C', 'G', 'D']);
expect(() => triadsForNumbers('G', [7])).toThrow();
// reducer.test.ts: a key change transposes every slot, repeats included
const next = sessionReducer(
  session({
    progression: triadsForNumbers('C', [1, 4, 5, 4]),
    perChordShapeOverrides: { 0: 1 },
    cagedPositionIndex: 3,
  }),
  { type: 'setKey', key: 'D' },
);
expect(next.progression).toEqual(triadsForNumbers('D', [1, 4, 5, 4]));
expect(next.perChordShapeOverrides).toEqual({});
expect(next.cagedPositionIndex).toBe(defaultPosition(pitchClass('D')));
// fretboard.test.ts: C / Am, shape 1
const box = landmarkBox('C', 1);
expect(fretMap(box.filter((t) => t.root === 'major'))).toBe('6:8 3:5 1:8');
expect(fretMap(box.filter((t) => t.root === 'minor'))).toBe('6:5 4:7 1:5');
// KeyPicker.test.tsx: 12 options; choosing the G option shows "G / Em" as selected
```

- [ ] **Step 2: Run** `npm test`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement.** The minor root is scale degree `'6'` of the major pentatonic. Delete tests for minor-key sessions; convert the rest to the new signatures, keeping their expected values. `KeyPicker` is a labelled `<select data-testid="key-select">` whose option values are major tonics.
- [ ] **Step 4: Run** the full checks. Expected: PASS.
- [ ] **Step 5: Commit** `refactor: pair major and relative minor keys`

### Task 3: Bring the docs and issues in line

**Files:**
- Modify: `docs/spec.md`, `README.md`

- [ ] **Step 1: Replace `docs/spec.md`** with the approved design's Goals, Non-goals, The design, and Done when sections.
- [ ] **Step 2: Update `README.md`:** describe the three concepts and Learn wiki, give the working npm scripts, and remove "Pre-implementation" and the ten-phase workflow.
- [ ] **Step 3: Commit** `docs: describe simplified jammr`, then push and open the PR.
- [ ] **Step 4: Update GitHub.** Close issues 6–10 with a comment linking the PR and the spec's "Original plan" table. Rewrite issue 11 as a checklist of the five PRs in this plan.

---

## PR 2: Quick start (`simplify-2-quick-start`)

### Task 4: Jams in session state

**Files:**
- Create: `src/session/jams.ts`, `src/session/jams.test.ts`
- Modify: `src/session/{types,reducer,index}.ts`, `src/session/reducer.test.ts`

**Interfaces:**
- Consumes: `triadsForNumbers`, `defaultPosition`.
- Produces:
  - `interface Jam { key: string; numbers: readonly number[] }`
  - `JAM_KEYS`, `PROGRESSIONS`
  - `randomJam(current: Jam | null, random?: () => number): Jam`
  - `Session` gains `started: boolean` and `editing: boolean`, both initially `false`
  - Actions `{ type: 'startJam'; jam: Jam }`, `{ type: 'startCustom' }`, `{ type: 'setEditing'; editing: boolean }`

- [ ] **Step 1: Write failing tests**

```ts
// jams.test.ts
expect(JAM_KEYS).toEqual(['C', 'G', 'D', 'A', 'E']);
expect(PROGRESSIONS).toEqual([
  [1, 5, 6, 4], [1, 6, 4, 5], [1, 4, 5, 4], [1, 4, 1, 5], [1, 6, 2, 5],
  [6, 4, 1, 5], [6, 5, 4, 5], [6, 2, 3, 6],
]);
it('never repeats the current jam', () => {
  const current = { key: 'C', numbers: [1, 5, 6, 4] };
  for (let i = 0; i < 39; i++) {
    expect(randomJam(current, () => i / 39)).not.toEqual(current);
  }
});
it('can reach all 40 jams', () => {
  const all = Array.from({ length: 40 }, (_, i) => randomJam(null, () => (i + 0.5) / 40));
  expect(new Set(all.map((j) => JSON.stringify(j))).size).toBe(40);
});
// reducer.test.ts
it('startJam replaces everything, even mid-edit', () => {
  const next = sessionReducer(
    session({ started: true, editing: true, perChordShapeOverrides: { 0: 1 }, cagedPositionIndex: 3 }),
    { type: 'startJam', jam: { key: 'G', numbers: [6, 4, 1, 5] } },
  );
  expect(next).toEqual({
    key: 'G',
    progression: triadsForNumbers('G', [6, 4, 1, 5]),
    cagedPositionIndex: defaultPosition(pitchClass('G')),
    perChordShapeOverrides: {},
    started: true,
    editing: false,
  });
});
it('startCustom keeps the key, empties the chords and opens the picker', () => {
  const next = sessionReducer(session({ key: 'A' }), { type: 'startCustom' });
  expect(next).toMatchObject({ key: 'A', progression: [], started: true, editing: true });
});
```

- [ ] **Step 2: Run** `npm test -- jams reducer`. Expected: FAIL.
- [ ] **Step 3: Implement.** Choose from the 40 combinations after removing the current one. Remove `clearProgression`; Custom jam replaces it.
- [ ] **Step 4: Run** `npm test`. Expected: PASS. **Commit** `feat: add ready-made and custom jams`

### Task 5: Home and jam pages

**Files:**
- Create: `src/routing/{useHashRoute.ts,useHashRoute.test.ts,index.ts}`, `src/pages/HomePage/*`, `src/pages/JamPage/*`
- Modify: `src/App.tsx`, `src/App.css`, `src/App.test.tsx`, `src/components/{ChordPalette,ChordStrip}/*`, `e2e/jam-sheet.spec.ts`

**Interfaces:**
- Produces:
  - `type Route = { page: 'home' } | { page: 'jam' } | { page: 'learn'; topic: string }`
  - `parseHash(hash: string): Route`, `useHashRoute(): Route`, `goToJam(): void`
  - Test ids `home-page`, `jam-page`, `lets-jam`, `custom-jam`, `edit-chords`, `back-to-jam`

- [ ] **Step 1: Write failing tests**

```tsx
// useHashRoute.test.ts
expect(parseHash('')).toEqual({ page: 'home' });
expect(parseHash('#/jam')).toEqual({ page: 'jam' });
expect(parseHash('#/learn/caged-shapes')).toEqual({ page: 'learn', topic: 'caged-shapes' });
expect(parseHash('#/learn')).toEqual({ page: 'learn', topic: 'number-system' });
expect(parseHash('#/nope')).toEqual({ page: 'home' });
// App.test.tsx (reset location.hash before each)
// 1. Home → click lets-jam → jam-page with 4 chord-strip-item, no chord-palette.
// 2. Initial hash '#/jam' → 4 chord-strip-item.
// 3. Home → custom-jam → 0 items and a visible chord-palette; go '#/' then '#/jam' → still 0 items.
// 4. On a jam, move-left, move-right and remove-chord are absent until edit-chords is clicked,
//    and absent again after a second click. Nudge buttons are always present.
```

- [ ] **Step 2: Run** `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `SessionProvider` wraps all routes so navigation keeps the jam. `useHashRoute` uses `useSyncExternalStore`.
  - `JamPage` starts a random jam in an effect only when `started` is false.
  - The header on home and jam has the jammr home link, Let's jam and Custom jam. `JamPage` adds `KeyPicker`, an `aria-pressed` Edit chords button, `ChordPalette` while editing, `ChordStrip` and the solo board.
  - Empty strip text: "Add chords with the picker above."
  - Until Task 8, a Learn address shows home and home has no topic links.
  - Home text:

```
A practice map for jamming with a looper pedal.

1. Get a progression and record it on your looper.
2. Move the chord shapes along the neck and layer a second part.
3. Solo over the top using the shaded areas.
```

  - When `started`, home also shows the `back-to-jam` link to `#/jam`.
- [ ] **Step 4: Update e2e.** Existing chord tests start from Custom jam in C. Add: one click from home gives four chords; reload on the jam page gives four chords; changing key to D keeps the same `chord-label` numbers.
- [ ] **Step 5: Run** the full checks and `npm run e2e`. Expected: PASS.
- [ ] **Step 6: Commit** `feat: add home page and quick-start jams`, then open the PR.

---

## PR 3: Solo neck (`simplify-3-solo-neck`)

### Task 6: Zones, arrows and ringed roots in `<Fretboard>`

**Files:**
- Modify: `src/components/Fretboard/{types.ts,Fretboard.tsx,Fretboard.test.tsx,index.ts}`

**Interfaces:**
- Produces:
  - `interface FretZone { startFret: number; endFret: number; label: string }`
  - `interface FretArrow { from: { string: number; fret: number }; to: { string: number; fret: number } }`
  - `FretboardProps` gains `zones?: FretZone[]` and `arrows?: FretArrow[]`
  - `FretPosition.variant` gains `'ring'`

- [ ] **Step 1: Write failing tests**

```tsx
const w: [number, number] = [0, 15];
const { container } = render(
  <Fretboard
    fretWindow={w}
    zones={[{ startFret: 5, endFret: 8, label: 'Shape 1' }]}
    arrows={[{ from: { string: 6, fret: 3 }, to: { string: 1, fret: 12 } }]}
    positions={[{ string: 6, fret: 5, variant: 'ring' }]}
  />,
);
const zone = container.querySelector('[data-testid="fret-zone"]')!;
expect(zone.getAttribute('x')).toBe(String(fretLineX(4, w)));
expect(zone.getAttribute('width')).toBe(String(fretLineX(8, w) - fretLineX(4, w)));
expect(container.textContent).toContain('Shape 1');
const arrow = container.querySelector('[data-testid="fret-arrow"]')!;
expect(arrow.getAttribute('x1')).toBe(String(noteX(3, w)));
expect(arrow.getAttribute('y2')).toBe(String(stringY(1)));
expect(container.querySelector('[data-testid="position-ring"]')!.getAttribute('fill')).toBe('white');
```

- [ ] **Step 2: Run** `npm test -- Fretboard`. Expected: FAIL.
- [ ] **Step 3: Implement.** Draw zones first, then frets and strings, arrows, and dots on top. Zone labels sit in the top margin. Arrowheads use an SVG marker with a `useId` id, so several boards can share a page.
- [ ] **Step 4: Run** `npm test`. Expected: PASS. **Commit** `feat: draw zones and arrows on the fretboard`

### Task 7: The solo neck

**Files:**
- Create: `src/components/SoloNeck/{SoloNeck.tsx,SoloNeck.css,SoloNeck.test.tsx,index.ts}`
- Modify: `src/theory/{fretboard,index}.ts`, `src/theory/fretboard.test.ts`, `src/session/{types,reducer,index}.ts`, `src/session/reducer.test.ts`, `src/pages/JamPage/JamPage.tsx`
- Delete: `src/components/PentatonicBoard/`

**Interfaces:**
- Consumes: Task 6 props, `boxWindow`, `landmarkBox`, `BoardTone.root`.
- Produces:
  - `diagonalArrow(key: string, shape: 1 | 4): { from: { string: number; fret: number }; to: { string: number; fret: number } }`
  - `type SoloHighlight = 'shape1' | 'shape4' | 'diagonals'`; `Session.soloHighlights: SoloHighlight[]`, initially `[]`
  - Action `{ type: 'toggleSoloHighlight'; highlight: SoloHighlight }`
  - Test ids `highlight-shape1`, `highlight-shape4`, `highlight-diagonals`
- Changes: `diagonalExtension(key, shape)` stays, but uses its own shaded area's octave instead of choosing one separately.

- [ ] **Step 1: Write failing tests**

```ts
// fretboard.test.ts
expect(diagonalArrow('C', 1)).toEqual({ from: { string: 6, fret: 3 }, to: { string: 1, fret: 12 } });
expect(diagonalArrow('C', 4)).toEqual({ from: { string: 6, fret: 8 }, to: { string: 1, fret: 15 } });
expect(diagonalArrow('G', 1)).toEqual({ from: { string: 6, fret: 10 }, to: { string: 1, fret: 15 } });
expect(diagonalArrow('D', 4)).toEqual({ from: { string: 6, fret: 2 }, to: { string: 1, fret: 7 } });
it.each(MAJOR_KEYS)('%s: areas fit the neck and arrows cross their own area', (key) => {
  for (const shape of [1, 4] as const) {
    const [lo, hi] = boxWindow(key, shape);
    expect(lo).toBeGreaterThanOrEqual(1);
    expect(hi).toBeLessThanOrEqual(BOARD_FRETS);
    const { from, to } = diagonalArrow(key, shape);
    const frets = [6, 5, 4, 3, 2, 1].map((s) => from.fret + ((6 - s) / 5) * (to.fret - from.fret));
    expect(frets.some((f) => f >= lo && f <= hi)).toBe(true);
  }
});
// Diagonal runs share their area's octave
expect(fretMap(diagonalExtension('C', 1))).toBe('6:3,5 5:3,5,7 4:5,7 3:5,7,9 2:8,10 1:8,10,12');
expect(fretMap(diagonalExtension('D', 4))).toBe('6:2 5:2 4:2,4 3:2,4 2:3,5,7 1:5,7');
// reducer.test.ts: toggling adds then removes a highlight; startJam, startCustom and setKey keep them.
// Update Task 4's exact startJam expectation to include soloHighlights.
// SoloNeck.test.tsx, in C:
// - by default: 2 fret-zone, 2 fret-arrow, 5 position-root, 5 position-ring, 0 position-dot;
//   legend text contains "C" and "Am"; 3 buttons, all aria-pressed="false"
// - shape1 on: still 5 roots and 5 rings, plus 6 dots. shape4 on: plus 8 dots. Both on: plus 14.
// - diagonals on: the drawn cells equal the area roots plus both diagonalExtension runs, each cell once
// - turning each off returns to the default counts; no dot has a text label
```

- [ ] **Step 2: Run** `npm test -- fretboard reducer SoloNeck`. Expected: FAIL.
- [ ] **Step 3: Implement.** The arrow's anchor is `boxWindow` start for shape 1 and start − 7 for shape 4. Add `DIAGONAL_OFFSETS` to it and keep frets 1–15. `from` is the lowest remaining fret on string 6; `to` is the highest on string 1. Zone labels are "Shape 1" and "Shape 4". `diagonalExtension` uses the same anchor and fret range. The buttons read "Shape 1", "Shape 4" and "Diagonals", sit in the Solo heading row and use `aria-pressed`. Highlighted roots inside or outside the areas keep the solid or ringed style.
- [ ] **Step 4: Run** the full checks and `npm run e2e`. Expected: PASS.
- [ ] **Step 5: Look at it** in the browser in C, G and D, with all three buttons off and on. Labels, roots and arrows must be distinguishable and not overlap text.
- [ ] **Step 6: Commit** `feat: replace pentatonic board with shaded solo neck`, then open the PR.

---

## PR 4: Learn wiki (`simplify-4-learn`)

### Task 8: Learn pages, info links and content

**Files:**
- Create: `src/learn/topics.ts`, `src/learn/{NumberSystem,CagedShapes,PentatonicShapes,LooperMethod}.tsx`, `src/pages/LearnPage/*`, `src/components/InfoLink/*`, `e2e/learn.spec.ts`
- Modify: `src/App.tsx`, `src/pages/{HomePage,JamPage}/*`, `src/components/{ChordStrip,SoloNeck}/*`, `src/theory/index.ts` (export `shapesForRoot`)

**Interfaces:**
- Consumes: `Route`, `back-to-jam`, `landmarkBox`, `shapesForRoot`.
- Produces:
  - `type TopicSlug = 'number-system' | 'caged-shapes' | 'pentatonic-shapes' | 'looper-method'`
  - `TOPICS: readonly { slug: TopicSlug; title: string }[]`, titled as in the spec
  - `<InfoLink topic={slug} />`: a link to `#/learn/<slug>` with the accessible name "Learn about <title>"

- [ ] **Step 1: Write failing tests**

```tsx
// LearnPage.test.tsx, for every topic
// - the h1 is the topic title and all four topics are linked, the current one with aria-current="page"
// - words inside [data-testid="topic-text"] number 100–200
// - a link to the newsletter URL exists
// - at most 2 elements match '[data-testid="fretboard"], table'
// - back-to-jam is present only when started is true
// - number-system in G: table text contains "I", "G", "ii", "Am", "vi", "Em"
// - an unknown topic shows the number system page
```

```ts
// e2e/learn.spec.ts
// Start a jam, change key to A, click global-up, one nudge-up and highlight-shape1.
// Record key, labels, base frets and the pressed highlight.
// Each jam-page info link opens its topic: Key → number-system, Chords → caged-shapes,
// Solo → pentatonic-shapes. back-to-jam and browser Back both restore the recorded values.
```

- [ ] **Step 2: Run** `npm test -- LearnPage`. Expected: FAIL.
- [ ] **Step 3: Build the pages and write the content.** Each topic must make these points:

| Topic | Points | Visual |
| --- | --- | --- |
| The number system | Six everyday chords per key; capitals are major, lowercase minor; the same numbers give the same progression in any key; the relative minor starts on vi | Table of the six chords in the current key |
| CAGED shapes | Each chord has several homes on the neck; a nearby shape avoids big jumps and separates the second layer from the first; dots show root (1), third (3 or b3) and fifth (5); part of a shape is enough | I chord as its lowest E shape and lowest A shape |
| Pentatonic shapes | Shape 1 from the low E root and shape 4 from the A root; in major, the pinky lands on the root, and in minor, the index finger does; diagonals link one area to the next; end phrases on a root to sound settled | Shapes 1 and 4 with every note, labelled by degree |
| The looper method | Record a clean foundation; add a part in a different area using arpeggios, sustained chords, syncopation or double-stops; solo on top; then erase it and start again | None |

- [ ] **Step 4: Add the links.** Info links go beside Key, Chords and Solo. Home links all four topics. On a route change, scroll to the top and move focus to the page's `h1`.
- [ ] **Step 5: Run** the full checks and `npm run e2e`. Expected: PASS.
- [ ] **Step 6: Commit** `feat: add Learn wiki`, then open the PR. Ask the user to read the four topics in the PR.

---

## PR 5: Polish (`simplify-5-polish`)

### Task 9: Tablet layout and accessibility

Changed during review: the two-column breakpoint became 980px, not 900px, so labels never drop below 9px.

**Files:**
- Create: `e2e/layout.spec.ts`
- Modify: `src/App.css`, `src/components/ChordStrip/ChordStrip.{tsx,css}`, `src/components/Fretboard/Fretboard.tsx` and test, page styles

- [ ] **Step 1: Write failing e2e tests**

```ts
for (const width of [1440, 1024, 768]) {
  // On '#/jam' at this width and 768 high:
  // - document.documentElement.scrollWidth <= width
  // - chord-strip scrollWidth <= its clientWidth
  // - every chord-strip-item lies fully between x = 0 and x = width
  // - dot labels render at 9px or more: font-size × (svg client width ÷ viewBox width)
}
// At 1440 and 1024, all four items share the same top. At 768 they form two rows of two.
// By keyboard alone from home: Tab to lets-jam, press Enter, and jam-page's h1 has focus.
```

- [ ] **Step 2: Run** `npm run e2e -- layout`. Expected: FAIL at 1024 and 768.
- [ ] **Step 3: Implement.** Replace the fixed 340px cards with a grid of four equal columns, or two below 900px; longer progressions wrap. Move the whole-set neck control into the Chords heading row. Raise dot radius to 13 (root 14) and label size to 17 so they stay readable when scaled. All controls need accessible names and a visible focus style.
- [ ] **Step 4: Run** the full checks and `npm run e2e`. Expected: PASS.
- [ ] **Step 5: Walk through the spec's "Done when" list** in the browser at all three widths, including an empty custom jam and an eight-chord jam.
- [ ] **Step 6: Commit** `feat: fit the jam page to tablets`, then open the PR.
