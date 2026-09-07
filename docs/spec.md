# jammr — v1 specification

## 1. Context

jammr helps a guitarist jam with themselves over a looper pedal by turning a key or a
chord progression into a single visual reference sheet. It is built on three layers,
stacked the way you'd build up a loop:

1. **Layer 1 — chords** from the key and the number system.
2. **Layer 2 — colour** from practical CAGED shapes: grips and partial grips that sit
   near each other on the neck, used to add movement over the loop.
3. **Layer 3 — solo** over landmark pentatonic shapes (shape 1 and shape 4) plus the
   diagonal run that connects them, so the player can improvise across the whole neck.

The approach follows the "3 Essential Skills" popularised by Dustin Hofsess — the Number
System, the CAGED System, and the Landmark Pentatonic System. His specific diagrams,
fingerings and course PDFs are proprietary; jammr implements the **general** ideas in its
own words and diagrams.

### Target user

A capable learner who already knows their open chords, barre chords and pentatonic boxes
but struggles to combine them into music. jammr gives tools and hints to *work the
connections out* — not an information dump. Hints deliberately skip fundamentals (how to
play a G chord, what the pentatonic shapes are) and focus on joining up: which CAGED
position is practical here, how the diagonal links the boxes, which tones to target over
each chord.

### Explicitly out of scope for v1

- Any audio. The player uses their own guitar and their own physical looper.
- Accounts, backend, sync. Everything is client-side.
- Non-standard tuning, capo, left-handed neck.
- Non-diatonic harmony, seventh chords, modes.
- Bars, tempo, rhythm — a progression is an ordered list of chords, nothing more.

## 2. Fixed decisions

| Area | Decision |
| --- | --- |
| Audio | None. Visual / theory companion only. |
| Persistence | `localStorage` only. Named session library. Fully client-side static site. |
| Primary device | Tablet / desktop (landscape). Responsive, but not phone-first. |
| Tuning / neck | Standard EADGBE, right-handed, ~15-fret neck. |
| Theory scope | Major keys + relative minor, diatonic triads only. Roman numerals. |
| Progression model | Ordered chord list. No bars, tempo, or rhythm. |
| Modes | **Reference** (everything shown) and **Learning** (grips revealed per chord + "why" hints). Global toggle. |
| Stack | React + Vite + TypeScript. No music-theory library. Static deploy. |

### Entry points

Two ways in; both resolve to `{ key, quality, progression }`:

- **Start from key** — pick a tonic and major/minor, then tap diatonic chords to build a
  progression.
- **Start from a progression** — either type chord names (`Am F C G`) or use the same
  diatonic-chord palette; the app infers the key and offers a correction if the guess is
  wrong.

(Starting "from a scale" collapses into "start from key" — the scale is always the key's
pentatonic.)

## 3. The Jam Sheet

A single screen. Four regions, top to bottom.

### 3.1 Setup bar

Key + quality selector · entry-point control · numeral ⇄ name label toggle · mode toggle
(Reference / Learning) · session menu (new / save / load / duplicate / delete).

### 3.2 Chord strip — Layers 1 + 2

A horizontal row, one item per chord in the progression. Each item is a **labelled mini
fretboard**:

- **Label** — number + name (per the global toggle), tinted with the chord's colour.
- **Colour** — auto-assigned from a fixed palette by slot (1st chord = colour A, 2nd = B,
  …). The same colour is reused for that chord's pentatonic highlight.
- **Mini fretboard** — a ~5-fret window showing **one full CAGED grip** for the chord. The
  full grip is drawn, not a reduced fragment; the player decides what to actually play
  from it. Dots are **numbered** and all drawn in the chord's single colour; the root is
  styled distinctly (e.g. square / ringed).
- **Global ▲ / ▼ control** — shifts every chord's grip to the next CAGED position up or
  down the neck *together*, keeping the set coherent (few neck jumps — the "practical
  shapes" idea expressed as a control).
- **Per-chord ▲ / ▼ nudge** — bump a single chord's grip independently when the global
  choice isn't ideal for it.
- **Practical ranking** — E / A / D in decreasing strength (the D-shape, lowest root on
  the 4th string, is the weakest). Ties in the auto grip choice go to the stronger shape.

### 3.3 Pentatonic board — Layer 3

One large full-neck fretboard below the strip:

- The key's major / minor pentatonic, roots emphasised.
- **Landmark shapes** — pentatonic shape 1 and shape 4, plus the diagonal connector run
  between them.
- **Filters** — box 1 · box 4 · diagonal connector · all-5-boxes (faint) · roots-only.
- **Per-chord "highlight chord tones" toggle** — one per chord, in the chord's colour.
  Lights that chord's root / 3rd / 5th within the scale on the big board. Several can be
  active at once, so the player can see shared / landing tones across the whole
  progression, colour-coded.

### 3.4 Hints panel — Learning mode

Concise "why" notes per layer, collapsible. Focused on joining-up, not fundamentals.

### 3.5 Reference vs Learning

- **Reference** — everything shown immediately; hints panel collapsed.
- **Learning** — each mini fretboard starts showing only the chord's root(s); the player
  reveals / places the practical grip per chord; the hints panel is populated.

## 4. Architecture

React + Vite + TypeScript. Static build (deploy to Netlify / Vercel / GitHub Pages).

### 4.1 `theory/` — pure TypeScript, unit-tested

The fiddly logic lives here and is covered by Vitest.

| File | Responsibility |
| --- | --- |
| `notes.ts` | Pitch classes, note-spelling helpers. |
| `keys.ts` | Correct enharmonic spelling per key (F wants B♭, not A♯); relative minor. Selectable-key lists are 12 tonics, one per pitch class, chromatic from C. |
| `diatonic.ts` | Key → the 7 diatonic triads with qualities + scale-degree numbers. |
| `pentatonic.ts` | Key + quality → pentatonic pitch set and interval degrees. |
| `parseChord.ts` | Chord-name string → `{ root, quality }` (triads: maj / min / dim; extendable to 7ths later). |
| `inferKey.ts` | Chord list → ranked candidate keys scored by diatonic fit. |
| `caged.ts` | CAGED shape geometry: for a root + shape (C/A/G/E/D), the string/fret positions in standard tuning; practical ranking; helpers to pick a coherent shape set for a progression at a neck position and step it up / down. |
| `fretboard.ts` | Map pitch / degree sets onto string-fret coordinates; landmark-box and diagonal-run computation. |

### 4.2 Components

- **`<Fretboard>`** — SVG primitive. Configurable fret range, string labels, dot rendering
  (numbered, coloured, root style), stacked overlay layers. **Reused** for the mini grips
  and the big pentatonic board.
- **`<ChordStrip>`** — the horizontal row + global and per-chord shape controls.
- **`<PentatonicBoard>`** — a big `<Fretboard>` + filters + per-chord chord-tone toggles.
- **`<SetupBar>`**, **`<HintsPanel>`**, **`<SessionMenu>`**.

`display/` holds the presentation helpers shared between components — how a chord is
shown, as opposed to what it *is* (`theory/`). They live outside any one component
because more than one needs them.

| File | Responsibility |
| --- | --- |
| `chordColors.ts` | The fixed eight-colour palette, assigned by progression slot. A chord's slot colour is reused for its chord-tone highlight on the pentatonic board, so the two layers agree. |
| `chordLabel.ts` | Chord → its written label in the current style: note name (`C`, `Am`) or Roman numeral cased by quality (`I`, `vi`). |

### 4.3 State

A single `Session` object:

```ts
interface Session {
  key: string;              // tonic, spelled for the key
  quality: 'major' | 'minor';
  progression: Chord[];     // ordered; { root, quality, number }
  cagedPositionIndex: number;                 // global neck position for the strip
  perChordShapeOverrides: Record<number, number>; // slot → shape offset
  mode: 'reference' | 'learning';
  labelStyle: 'number' | 'name';
  pentatonicFilters: PentatonicFilter[];
  activeChordToneChords: number[];            // progression slots highlighted on the board
}
```

React context + `useReducer` (keeps dependencies near zero). Persist the active session
and a `sessions` index to `localStorage`.

### 4.4 Testing

- **Vitest** for `theory/`: key spelling across all 15 keys, diatonic sets, pentatonic
  degrees, key inference, CAGED geometry and stepping.
- **React Testing Library** for interactions: build a progression, move shapes globally
  and per-chord, toggle chord-tone highlights, save / load / duplicate / delete a session,
  flip the numeral ⇄ name toggle, switch modes.

## 5. Delivery plan

Ten build phases, each a self-contained GitHub issue. Rough dependency order:

| Phase | Deliverable | Depends on |
| --- | --- | --- |
| 1 | Scaffold: Vite + React + TS, lint, Vitest; `<Fretboard>` SVG primitive with fixtures | — |
| 2 | Theory core: `notes`, `keys` / spelling, `diatonic`, `pentatonic` + tests | 1 |
| 3 | Chords: setup bar + "start from key" flow → `<ChordStrip>` grips via `caged.ts` + practical ranking → global & per-chord shape controls | 1, 2 |
| 4 | Pentatonic board: scale render, landmark boxes, diagonal, filters | 1, 2 |
| 5 | Chord-tone highlights: per-chord colour toggles overlaid on the big board | 3, 4 |
| 6 | Start from a progression: chord-name parser + key inference + palette fallback | 2, 3 |
| 7 | Session library: `localStorage` save / load / duplicate / delete / name | 3, 4 |
| 8 | Modes: per-chord grip reveal in Learning mode; write hints-panel content | 3, 4 |
| 9 | Polish: numeral ⇄ name toggle, responsive tablet/desktop layout, onboarding / empty states, keyboard nudge | 3–8 |
| 10 | Content pass: concise original explainer + hint copy for all three layers | 8 |

## 6. Open questions

- **Mini-grip dot numbering** — this spec assumes chord-tone numbers (1 / 3 / 5,
  repeating), which reinforces the number-system pedagogy. If "number the dots" meant
  fretting-hand finger numbers (1–4), that's a small change isolated to `<Fretboard>`.

## 7. Verification (v1 acceptance)

- `npm run test` green (theory + component tests).
- `npm run build` produces a static bundle; `npm run preview` serves it.
- Manual end-to-end at desktop and tablet widths:
  - Start from **C major** → strip shows I–V–vi–IV with coherent grips; global ▲/▼ moves
    them along the neck together; per-chord nudge moves one.
  - Start from progression **`Am F C G`** → infers C major / A minor; palette fallback
    also builds the same progression.
  - Pentatonic board shows C / Am pentatonic; box 1 / box 4 / diagonal filters work;
    toggling each chord's chord-tone highlight lights its tones in its colour, stackable.
  - Switch to **Learning mode** → grips hidden until revealed per chord; hints appear.
  - Save a session, reload the page, load it back intact; duplicate and delete.
  - Number ⇄ name toggle flips every label.
