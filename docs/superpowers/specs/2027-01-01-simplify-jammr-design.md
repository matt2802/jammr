# jammr, simplified: design

Status: approved 2027-01-01. This replaces `docs/spec.md`.

Changed after review, on the same day. `docs/spec.md` is up to date; the text below is as approved.

- The solo neck has no diagonal arrows, and a button for each diagonal.
- Learn has a fifth topic, on the progressions jammr uses, with a well-known song for each.
- Learn diagrams and tables sit with the text they belong to.
- vi–I–V–IV replaces vi–ii–iii–vi, which had no well-known song to point to.
- jammr credits Hofsess's approach by name but no longer links to the newsletter.

## Why

jammr is a practice aid for the looper pedal method in
Dustin Hofsess's newsletter, volume 4:
loop a progression, add a second part using CAGED shapes elsewhere on the neck, then solo
over it with the landmark pentatonic shapes.

The v1 plan grew past that. It gained several ways to enter chords, a board with many
filters, and plans for saved sessions, while the learning content was left until last.
This design returns to the three concepts.

The player already knows open chords, barre chords and the pentatonic boxes. They want
something to play quickly, and a refresher on a concept when they need one.

## Goals

- From the home page, one tap gives a sensible progression with playable chord shapes.
- The three concepts are visible on one uncluttered jam page.
- A short reference on each concept is one tap away, and one tap returns to the
  jam exactly as it was.

## Non-goals

Audio, tempo, rhythm notation, accounts, saved sessions, typed chord entry, key detection,
seventh or diminished chords, other tunings, left-handed necks, phone-first layout.

## What would make this a failure

- The jam page feels busy.
- Learning becomes a course, quiz or sequence of steps the player has to get through.
- The player has to make several choices before they can play.

## Approaches considered

| Where the reference lives | Trade-off |
| --- | --- |
| **Separate Learn wiki (chosen)** | Simplest layout, with room for diagrams. The player leaves the jam page to read, so the jam must be there unchanged when they return. |
| Side panel | Keeps the jam on screen, but four chord diagrams beside an open panel don't fit well on a tablet. |
| Expandable sections on the jam page | Moves the chords and adds clutter. |

The player chose the wiki because it avoids the side panel's layout problems.

## The design

### Home page

A one-line description, a short how-to, two buttons (**Let's jam** and **Custom jam**), and
links to the Learn topics.

The how-to, in about this much text:

1. Get a progression and record it on your looper.
2. Move the chord shapes along the neck and layer a second part.
3. Solo over the top using the shaded areas.

### Jam page

```
jammr      [ Let's jam ]  [ Custom jam ]      Key [ G / Em ]

Chords                              [Edit chords]   neck ▲▼   (i)
 I  G       vi  Em     IV  C      V  D
[shape]    [shape]    [shape]    [shape]

Solo          [Shape 1] [Shape 4] [Diagonals]                  (i)
[ full neck: two shaded areas, root notes, two diagonal arrows ]
```

**Let's jam** picks a random progression and key, and never repeats the combination
currently on screen. Keys are C, G, D, A and E, each paired with its relative minor.
Progressions are four bars, one chord per bar:

| Feel | Numbers |
| --- | --- |
| Major | I–V–vi–IV |
| Major | I–vi–IV–V |
| Major | I–IV–V–IV |
| Major | I–IV–I–V |
| Major | I–vi–ii–V |
| Minor | vi–IV–I–V |
| Minor | vi–V–IV–V |
| Minor | vi–ii–iii–vi |

**Custom jam** starts with no chords, keeps the current key (C / Am if there is none), and
opens the chord picker. The picker shows the key's six major and minor chords by number and
name; tapping one adds it. **Edit chords** opens the same picker for any jam. Reorder and
remove controls appear only while the picker is open.

**Key** is one list of 12 major and relative minor pairs. Numbers always count from the
major key, so in C / Am the Am chord is vi. Changing key keeps the progression's numbers and
transposes the chords. It also resets the shapes to the new key's
default neck position and clears any single-chord nudges.

**Chord diagrams** keep today's shapes, colours, layout solving, whole-set neck control and
single-chord nudges. Each card shows both number and name.

**Solo neck** shows:

- A lightly shaded area for pentatonic shape 1 and another for shape 4, both labelled.
- Root notes inside those areas only: solid for the major root, ringed for the relative
  minor root, with a small legend.
- One slim arrow per shape for its diagonal extension, running from the low strings to the
  high strings through its own shaded area and cut off at the ends of the neck.

Three toggle buttons, **Shape 1**, **Shape 4** and **Diagonals**, bring up the scale notes in
that area or along both diagonal runs. They work in any combination and are all off to begin
with, so the neck starts uncluttered. Notes are plain, unlabelled dots, and roots keep their
solid and ringed styles. The choice stays on when the jam or key changes. There is no
chord-tone highlighting.

### Learn wiki

One simple page per topic, with a list of all topics on each. Info links on the jam page go
straight to the matching topic. When there is a jam, every Learn page has a clear **Back to
jam** link, and the jam returns unchanged: same chords, key and shape positions.

| Topic | Covers | Opened from |
| --- | --- | --- |
| The number system | Which chords are in a key, why numbers transpose, relative minors | Key |
| CAGED shapes | Finding the same chord elsewhere, choosing nearby shapes, what the numbered dots mean | Chords |
| Pentatonic shapes | Shapes 1 and 4 note by note, finding them from the E and A string roots, using the diagonals | Solo |
| The looper method | The three layers, and ideas for the second part: arpeggios, sustained chords, syncopation, double-stops | Home |

Each topic is roughly 100–200 words plus at most two diagrams or tables. Examples use the
current key, or C / Am if there is no jam yet. The text and diagrams are original, credit Dustin Hofsess's approach and link
to the article. They do not teach basics such as how to play a G chord.

### State

The current jam lasts while the app is open, including moving between home, the jam page
and Learn. Browser Back works between all of them. Reloading the jam page loads a fresh random jam.
Nothing is stored.

## What changes in the code

- **Keep:** the chord strip, CAGED solving, `<Fretboard>`, chord colours, key spelling,
  diatonic chords, box positions.
- **Change:** a session holds one major tonic, with no major/minor setting. The pentatonic
  board becomes the simpler solo neck with three highlight buttons. Each diagonal must use the
  same octave as its shaded area; today the two are placed independently and can land in different octaves.
- **Remove:** chord parsing, key detection, chord-tone highlighting, the old pentatonic filters,
  the out-of-key marker, and the fretboard drawing used only by those features.
- **Add:** home page, Learn pages, progression list, combined key picker, and support
  for shaded areas and arrows in `<Fretboard>`.
- No new runtime dependencies.

## Original plan: what happens to each part

| Original phase | Outcome |
| --- | --- |
| 1–3: fretboard, theory, chord strip | Kept |
| 4: pentatonic board | Simplified to shaded areas, with three highlight buttons |
| 5: chord-tone highlights | Removed |
| 6: typed progressions and key detection | Removed |
| 7: saved sessions | Dropped; the method treats loops as temporary |
| 8: learning mode with hidden shapes | Replaced by the Learn wiki |
| 9: polish | Tablet layout and empty state kept; number/name switch and keyboard nudges dropped |
| 10: written content | Kept and brought forward as the Learn topics |

## Delivery order

1. **Strip back:** remove what's listed above, combine the keys, rewrite the spec and README.
2. **Quick start:** home page, Let's jam, Custom jam, transposing key changes.
3. **Solo neck:** shaded areas, roots, diagonal arrows and highlight buttons.
4. **Learn wiki:** topic pages, info links, Back to jam and all four topics.
5. **Polish:** layout at 1440, 1024 and 768 px wide, empty state, accessibility.

Each is one pull request with the app working at the end. GitHub issues 6–11 are closed or
rewritten to match once this design is approved.

## Done when

- One tap from home shows four chords with shapes near each other on the neck.
- Changing key keeps the same numbers and transposes every chord.
- In all 12 keys, both areas are fully on the neck and each arrow passes through its own area.
- Every info link opens the right topic, and Back to jam restores the jam unchanged.
- At 1024 px wide, all four chord diagrams are visible and readable without
  sideways scrolling.
- Each solo neck button shows only its own scale notes, and turning all three off returns to
  shaded areas, roots and arrows.
- Unit tests, end-to-end tests, lint and build pass.

## Left to the builder

Component structure, how the pages are routed, exact colours and sizes, animation, and
final wording within the limits above.
