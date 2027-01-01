# jammr

A visual reference sheet for jamming with yourself over a looper pedal.

**Live:** <https://matt2802.github.io/jammr/>

You loop a chord progression, add a second part, then solo over the top. jammr is built
around the three concepts that make that work:

1. **The number system**: which chords belong to a key, so a progression can move to any key.
2. **CAGED shapes**: the same chords elsewhere on the neck, for a second layer over the loop.
3. **Landmark pentatonic shapes**: shapes 1 and 4 and the diagonals through them, for soloing.

It's aimed at players who already know their open chords, barre chords and pentatonic boxes
and want to turn them into music. It is **not** an audio app: you play your own guitar into
your own looper, and jammr is the map.

The approach follows the "3 Essential Skills" popularised by Dustin Hofsess (the Number
System, the CAGED System, the Landmark Pentatonic System); see
their newsletter, volume 4 for the
looper method. jammr implements those ideas in its own words and its own diagrams; it does
not reproduce their course materials.

## Status

Everything planned for V1 is built; the wording is being finished. jammr has a home page, one-tap
**Let's jam** (a random progression and key) and **Custom jam** (start empty), and a jam page with:

- a key picker listing 12 major keys, each paired with its relative minor (`C / Am`)
- **Edit chords**, which opens the key's six major and minor chords to tap into a progression
- a chord strip with a CAGED shape for each chord: move all shapes along the neck, nudge one,
  reorder or remove chords; changing key keeps the numbers and transposes the chords
- a solo neck with shaded areas for pentatonic shapes 1 and 4, and their roots,
  plus **Shape 1**, **Shape 4**, **Diagonal 1** and **Diagonal 4** buttons that add the scale notes

A short **Learn** wiki covers the number system, the progressions jammr uses, CAGED shapes,
pentatonic shapes and the looper method, with examples in the current key. Info links on the jam page open the matching topic, and
**Back to jam** returns to the jam unchanged.

The jam page is laid out for tablets and laptops: four chords to a line, two below 980 px wide, or
one below 480 px.

The page copy, Learn entries and progressions are Markdown files in [`content`](content). To change
them, see the [editing guide](content/README.md).

See the [spec](docs/spec.md) for the full description.

## Development

```sh
npm install
npm run dev          # local dev server
npm test             # unit and component tests (Vitest)
npm run lint         # ESLint
npm run format       # Prettier, rewriting files
npm run format:check # Prettier, checking only
npm run build        # type-check and build the static bundle
npm run preview      # serve the built bundle
npm run e2e          # end-to-end tests (Playwright)
```

Before the first end-to-end run, install the browser with
`npx playwright install chromium`. The tests build the app and serve it on port 4199, which
must be free.

## Deployment

Merging to `main` publishes the live site, once the tests, lint, formatting, build and end-to-end
tests pass.

Each pull request gets its own staging copy at
`https://matt2802.github.io/jammr/pr-preview/pr-<number>/`, linked in a comment on the pull
request and removed when it closes. Pull requests from forks are tested but not deployed.

GitHub doesn't run the cleanup for a pull request closed with merge conflicts. Delete its
`pr-preview/pr-<number>/` folder from the `gh-pages` branch instead.

Re-running an old run won't replace a newer version.

GitHub Pages serves the `gh-pages` branch, set under Settings > Pages as `gh-pages`, `/ (root)`.
The branch is generated, so don't edit anything else in it by hand.

## Tech

- React, TypeScript and Vite, built as a static site. The only runtime dependencies are
  React and `marked`, which renders the Markdown in [`content`](content).
- Music theory is a small hand-written module in [`src/theory`](src/theory) (no theory library).
- State lives in React context and `useReducer`. Nothing is stored: reloading starts afresh.
- Tests: Vitest and React Testing Library, plus Playwright end to end.
