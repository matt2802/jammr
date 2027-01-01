# V1 quality pass and editable content: design

## Why

jammr is close to V1 and only the copy is left. The owner wants to edit the copy, wiki entries,
links and jam progressions without touching code, and wants the code simple, free of dead weight
and easy to maintain.

## Goals

- All page copy lives in Markdown under `content/`. Adding a wiki entry means adding one file.
- The Let's jam progressions live in one file: numbers, plus an optional example song.
- Rewording never breaks a test. Real mistakes (broken link, unknown placeholder, missing title,
  chord number outside 1 to 6) do, with a message naming the file.
- Small fixes: unused code, formatting check, test port, phone overflow, tab icon and page titles.

## Non-goals

A CMS or in-app editor, links out of jammr, a redesign, and restructuring the theory or session
code. Screen-reader labels, tooltips, diagram captions and
the Shape and Diagonal names stay in code.

## Content

| File                      | Holds                                                                         |
| ------------------------- | ----------------------------------------------------------------------------- |
| `content/home.md`         | Home page tagline and how-to                                                  |
| `content/labels.md` | Button labels, headings, hints, the Learn credit, and which entry each info link opens |
| `content/progressions.md` | The Let's jam progressions                                                    |
| `content/learn/<name>.md` | One wiki entry each; the file name is its address                             |
| `content/README.md`       | The editing guide                                                             |

Each wiki entry starts with `title` and `order`. Menus are built from the files.

Progressions are listed under `## Major` or `## Minor`, which decides the Learn table they appear in:

    ## Major
    - 1 5 6 4: With or Without You, U2
    - 1 4 5 5

Numbers are 1 to 6, counted from the major key. 7 is refused because jammr has no diminished
chords. Any length works; the jam page wraps after four. The song is optional.

Placeholders fill in the player's key: `{{key}}`, `{{chords 1 5 6 4}}` and similar.
`{{diagram caged-shapes}}` and `{{progressions major}}`, on a line of their own, draw a visual.

Links between entries are written `[CAGED shapes](caged-shapes.md)`, so they also work on GitHub.

## Approaches

1. **Markdown files and a small Markdown library (chosen).** One new dependency, `marked`.
2. **Plain text in code files.** No dependency, but still means editing code.
3. **A CMS.** Friendliest editing, but adds a service, accounts and upkeep.

## Quality

- End-to-end tests run against the built app on their own port, never another app's server.
- CI checks code formatting, but never `content/`, so an edit made on GitHub can't fail on layout.
- Tests check the music facts and the content files' validity, not wording or length.
- Each page has its own browser title.

## Done when

- Adding a file to `content/learn/` adds a working entry to every topic menu, with no code change.
- Editing `content/progressions.md` changes both Let's jam and the Learn tables.
- Apart from the fixes above, the app looks and reads as it did.
- Unit tests, end-to-end tests, lint, formatting and build pass.
