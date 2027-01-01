# jammr specification

jammr is a practice aid for the looper pedal method in
Dustin Hofsess's newsletter, volume 4:
loop a progression, add a second part using CAGED shapes elsewhere on the neck, then solo
over it with the landmark pentatonic shapes.

This is the living spec: it describes the app being built, not only what exists today. For
the current state see the [README](../README.md); for the reasoning and history see the
[approved design](superpowers/specs/2027-01-01-simplify-jammr-design.md).

## Goals

- From the home page, one tap gives a sensible progression with playable chord shapes.
- The three concepts are visible on one uncluttered jam page.
- A short reference on each concept is one tap away, and one tap returns to the
  jam exactly as it was.

## Non-goals

Audio, tempo, rhythm notation, accounts, saved sessions, typed chord entry, key detection,
seventh or diminished chords, other tunings, left-handed necks, phone-first layout.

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

Solo          [Shape 1] [Shape 4] [Diagonal 1] [Diagonal 4]    (i)
[ full neck: two shaded areas and their root notes ]
```

**Let's jam** picks a random progression and key, and never repeats the combination
currently on screen. Keys are C, G, D, A and E, each paired with its relative minor.
Progressions are four bars, one chord per bar:

| Feel  | Numbers   |
| ----- | --------- |
| Major | I–V–vi–IV |
| Major | I–vi–IV–V |
| Major | I–IV–V–IV |
| Major | I–IV–I–V  |
| Major | I–vi–ii–V |
| Minor | vi–IV–I–V |
| Minor | vi–V–IV–V |
| Minor | vi–I–V–IV |

**Custom jam** starts with no chords, keeps the current key (C / Am if there is none), and
opens the chord picker. The picker shows the key's six major and minor chords by number and
name; tapping one adds it. **Edit chords** opens the same picker for any jam. Reorder and
remove controls appear only while the picker is open.

**Key** is one list of 12 major and relative minor pairs. Numbers always count from the
major key, so in C / Am the Am chord is vi. Changing key keeps the progression's numbers and
transposes the chords. It also resets the shapes to the new key's
default neck position and clears any single-chord nudges.

**Chord diagrams** show CAGED shapes in chord colours, with layout solving, a whole-set neck
control and single-chord nudges. Each card shows both number and name.

**Solo neck** shows:

- A lightly shaded area for pentatonic shape 1 and another for shape 4, both labelled.
- Root notes inside those areas only: solid for the major root, ringed for the relative
  minor root, with a small legend.

Four toggle buttons bring up scale notes: **Shape 1** and **Shape 4** for each area, and
**Diagonal 1** and **Diagonal 4** for the diagonal run through each one, cut off at the ends of
the neck. They work in any combination and are all off to begin
with, so the neck starts uncluttered. Notes are plain, unlabelled dots, and roots keep their
solid and ringed styles. The choice stays on when the jam or key changes. There is no
chord-tone highlighting.

### Learn wiki

One simple page per topic, with a list of all topics on each. Info links on the jam page go
straight to the matching topic. When there is a jam, every Learn page has a clear **Back to
jam** link, and the jam returns unchanged: same chords, key and shape positions.

| Topic             | Covers                                                                                                  | Opened from |
| ----------------- | ------------------------------------------------------------------------------------------------------- | ----------- |
| The number system | Which chords are in a key, why numbers transpose, relative minors                                       | Key         |
| Progressions      | The eight ready-made progressions in the current key, how they relate, and a well-known song for each   | Home        |
| CAGED shapes      | Finding the same chord elsewhere, choosing nearby shapes, what the numbered dots mean                   | Chords      |
| Pentatonic shapes | Shapes 1 and 4 note by note, finding them from the E and A string roots, using the diagonals            | Solo        |
| The looper method | The three layers, and ideas for the second part: arpeggios, sustained chords, syncopation, double-stops | Home        |

Each topic is roughly 100–200 words plus at most two diagrams or tables, each placed with the
text it belongs to. Examples use the
current key, or C / Am if there is no jam yet. The text and diagrams are original, credit Dustin Hofsess's approach
by name, without linking out. They do not teach basics such as how to play a G chord.

### State

The current jam lasts while the app is open, including moving between home, the jam page
and Learn. Browser Back works between all of them. Reloading the jam page loads a fresh random jam.
Nothing is stored.

## Done when

- One tap from home shows four chords with shapes near each other on the neck.
- Changing key keeps the same numbers and transposes every chord.
- In all 12 keys, both areas are fully on the neck and each diagonal runs through its own area.
- Every info link opens the right topic, and Back to jam restores the jam unchanged.
- At 1024 px wide, all four chord diagrams are visible and readable without
  sideways scrolling.
- Each solo neck button shows only its own scale notes, and turning all four off returns to
  shaded areas and roots.
- Unit tests, end-to-end tests, lint and build pass.
