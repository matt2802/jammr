# jammr

A visual reference sheet for jamming with yourself over a looper pedal.

jammr turns a key or a chord progression into a single glanceable sheet built on three
layers you stack like a loop:

1. **Chords** — from the key and the number system.
2. **Colour** — practical CAGED shapes (grips that sit near each other on the neck) to
   add movement over the loop.
3. **Solo** — landmark pentatonic shapes plus the diagonal run that connects them, so you
   can improvise across the whole neck.

It's aimed at players who already know their chords and pentatonic boxes but struggle to
combine them into music. jammr gives tools and hints to work the connections out — it is
**not** an audio app. You play your own guitar into your own looper; jammr is the map.

The approach follows the "3 Essential Skills" popularised by Dustin Hofsess (the Number
System, the CAGED System, the Landmark Pentatonic System). jammr implements those ideas in
its own words and its own diagrams; it does not reproduce his course materials.

## Status

Pre-implementation. The full v1 design lives in [`docs/spec.md`](docs/spec.md). Work is
tracked as GitHub issues — one per build phase, under a tracking issue.

## Tech

- React + Vite + TypeScript, static build. Near-zero runtime dependencies.
- Music theory is a small hand-rolled `theory/` module (no theory library).
- State in React context + `useReducer`; sessions persisted to `localStorage`.
- Tests: Vitest for `theory/`, React Testing Library for interactions.

## Development

_Scaffolding lands in phase 1 (see issues). Once it does:_

```sh
npm install
npm run dev      # local dev server
npm run test     # vitest
npm run build    # static production bundle
npm run preview  # serve the built bundle
```

## Contributing / task handoff

Each build phase is a self-contained GitHub issue that a fresh working session can pick up
cold. The workflow per task:

1. Pick the lowest-numbered open phase issue whose dependencies are closed (the tracking
   issue lists the order).
2. Branch from `main`: `git checkout -b phase-N-short-name`.
3. Implement to the issue's acceptance criteria. Follow the spec; if the spec is wrong or
   unclear, note it on the issue rather than guessing.
4. Open a PR that closes the issue (`Closes #N`). Keep PRs scoped to one phase.
5. `npm run test` and `npm run build` must pass before review.
