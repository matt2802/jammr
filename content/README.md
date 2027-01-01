# Editing jammr

Everything you can change is in this folder. Edit it in your browser on GitHub; there is no code to touch.

| File | What it holds |
| --- | --- |
| [home.md](home.md) | The home page title, tagline and how-to |
| [labels.md](labels.md) | Buttons, headings, hints, the credit under each Learn entry, and which entry each "i" opens |
| [progressions.md](progressions.md) | The Let's jam progressions and their example songs |
| [learn/](learn) | The Learn wiki, one file per entry |

Diagram captions, table headings and the Shape and Diagonal buttons are in the code, so they aren't here.

## Change some wording

1. Open the file and press the pencil.
2. Edit the words. Between the `---` lines at the top, change only what comes after each colon, and don't leave it empty.
3. Press **Commit changes**, choose **Create a new branch**, then **Propose changes** and **Create pull request**.
4. Wait for the checks on the pull request. When they pass, a comment there links to a staging copy of jammr. Look at your change in it.
5. Press **Merge pull request**. The live site updates once the checks have run again.

To change another file in the same pull request, click its branch name (the second one, under the title), edit the file there and commit straight to that branch.

Wording is never checked, so write what you like. If you rename a button, look for its old name in the other files too.

## Add a wiki entry

Open `learn`, press **Add file**, then **Create new file**. Name it with small letters, numbers and hyphens, like `palm-muting.md`. Start from this:

```
---
title: Palm muting
order: 6
---

Rest the side of your hand on the strings. Try it in {{key}} with {{chords 1 5 6 4}}.

## Where to use it

- On the foundation layer, to leave room for the solo.
- With [CAGED shapes](caged-shapes.md) low on the neck.
```

It appears in the menus on the home page and the Learn pages by itself. `order` is its place in them, lowest first. Headings in the text start with `##`.

Save it with steps 3 to 5 above. The same goes for every change below.

## Rename or delete an entry

- **New title:** change `title`. The menus follow, but links to it in other text keep the words you gave them.
- **New file name:** press the pencil and edit the name above the text. This changes the entry's web address.
- **Delete:** open the file, then choose **Delete file** from the **…** menu.

After a new file name or a delete, update every link to the old name. Also check the three `-info` lines in `labels.md`, which give the file name without `.md`, like `key-info: number-system`. Do it all in the same pull request.

## Link to another page

| To link to | Write |
| --- | --- |
| An entry, from another entry | `[CAGED shapes](caged-shapes.md)` |
| An entry, from `home.md` | `[CAGED shapes](learn/caged-shapes.md)` |
| The home page | `[home](#/)` |
| The jam | `[your jam](#/jam)` |

Links to other websites, images and HTML are refused.

## Change the progressions

In `progressions.md`, add a line under `## Major` or `## Minor`:

```
- 1 4 5 5
- 1 5 4 5: Song Title, Artist
```

- Use numbers 1 to 6 with spaces between them, as many as you like, and list each progression once. They count from the major key, even under `## Minor`.
- The song is optional. Write it as Title, Artist. The last comma splits the two, so an artist with a comma in their name comes out slightly wrong: part of the name is styled as the title.
- Any line starting with a bullet or dash (`-`, `*`, `+`, `•`, `–`, `—`) is read as a progression, so don't start a note with one.

Let's jam and the tables in the Progressions entry both update. That entry also talks about particular progressions, so reread [its text](learn/progressions.md) afterwards.

## Show the player's key

These fill themselves in for whatever key the player is in. They work in the text of wiki entries and the home page, and in `jam-title` in `labels.md`. They don't work in titles or other labels.

| Write | In C / Am it shows |
| --- | --- |
| `{{key}}` | C / Am |
| `{{major}}`, `{{minor}}` | C, Am |
| `{{minor-root}}` | A |
| `{{chords 1 5 6 4}}` | C–G–Am–F |
| `{{numbers 1 5 6 4}}` | I–V–vi–IV |
| `{{key-up}}` | D / Bm, the key two frets higher |
| `{{chords-up 1 5 6 4}}` | D–A–Bm–G, the chords two frets higher |
| `{{shape1-frets}}`, `{{shape4-frets}}` | 5 to 8, 12 to 15: the frets each pentatonic shape covers |
| `{{lower-shape}}`, `{{upper-shape}}` | 1, 4: which of those shapes is lower and higher on the neck |
| `{{upper-fret}}` | 12, the fret where the higher shape starts |

## Add a diagram or table

Put one of these on a line of its own, in a wiki entry or the home page text:

| Write | It draws |
| --- | --- |
| `{{diagram key-chords}}` | The six chords in the key |
| `{{diagram caged-shapes}}` | The I chord as an E shape and as an A shape |
| `{{diagram pentatonic-shapes}}` | Pentatonic shapes 1 and 4 |
| `{{progressions major}}` | The progressions under `## Major` |
| `{{progressions minor}}` | The progressions under `## Minor` |

## If a check fails

Nothing is published until it's fixed, so the live site is safe. On the pull request, click the failed check called **checks**, then open its **Unit tests** step. One mistake can set off several errors. The useful one names a file in `content/`, either in the message:

```
Error: content/progressions.md line 12: "- 1 7 5 5" needs chord numbers from 1 to 6 with spaces between them, like "- 1 5 6 4: Song, Artist".
```

or in a `FAIL` line just above it:

```
FAIL  src/content/content.test.tsx > content/learn/palm-muting.md has no mistakes
Error: "[CAGED shapes](caged-shape.md)" doesn't link to a page in jammr. Link to an entry by its file name, like "[words](number-system.md)", or to "#/" or "#/jam".
```

Fix the file on the same branch, and the checks run again.
