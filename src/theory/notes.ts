/**
 * Pitch-class model and note-spelling helpers. No React, no DOM — unit-tested directly.
 *
 * A "note" here is a letter A–G plus an accidental offset in semitones (`0` natural,
 * `1` sharp, `-1` flat, `2` double-sharp, …). Twelve pitch classes, `C = 0`.
 *
 * Spelling matters: F major wants B♭, not A♯. The scale builders in `keys.ts` walk
 * consecutive letters and call `spellNote` to choose each accidental, so enharmonic
 * choices fall out of the letter sequence rather than a lookup table.
 */

export type Letter = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

/** Musical-alphabet order, for stepping between letters. */
export const LETTERS: readonly Letter[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

/** Chromatic index of each natural letter. */
export const LETTER_PITCH_CLASS: Record<Letter, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

/** True modulo — always in `[0, m)`, unlike `%` for negative operands. */
export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

const ACCIDENTAL_OFFSET: Record<string, number> = {
  '#': 1,
  '♯': 1,
  b: -1,
  '♭': -1,
  x: 2,
};

export interface Note {
  letter: Letter;
  /** Semitone offset from the natural letter: `-1` flat, `0` natural, `1` sharp, `2` double-sharp. */
  accidental: number;
}

/** Parse a note string (`'c'`, `'F#'`, `'B♭'`, `'Bbb'`, `'Fx'`) into letter + accidental. */
export function parseNote(note: string): Note {
  const letter = note[0]?.toUpperCase() as Letter;
  let accidental = 0;
  for (const ch of note.slice(1)) {
    accidental += ACCIDENTAL_OFFSET[ch] ?? 0;
  }
  return { letter, accidental };
}

/** Render a note back to a string: sharps for positive accidentals, flats for negative. */
export function formatNote({ letter, accidental }: Note): string {
  if (accidental >= 0) return letter + '#'.repeat(accidental);
  return letter + 'b'.repeat(-accidental);
}

/** Chromatic pitch class (`0`–`11`, `C = 0`) of a note string. */
export function pitchClass(note: string): number {
  const { letter, accidental } = parseNote(note);
  return mod(LETTER_PITCH_CLASS[letter] + accidental, 12);
}

/** The letter `steps` places up the musical alphabet from `letter`, wrapping past G. */
export function letterAt(letter: Letter, steps: number): Letter {
  return LETTERS[mod(LETTERS.indexOf(letter) + steps, LETTERS.length)];
}

/**
 * Spell `targetPc` using the given letter, choosing the accidental that needs the
 * fewest semitones. The difference is folded to `(-6, 6]` so a pitch class on the far
 * side of the octave (e.g. B → C) comes back as `B#`, not `B` with a +11 accidental.
 */
export function spellNote(letter: Letter, targetPc: number): string {
  const accidental = mod(targetPc - LETTER_PITCH_CLASS[letter] + 6, 12) - 6;
  return formatNote({ letter, accidental });
}

/** Ascending semitone distance from `from` up to `to` (`0`–`11`). */
export function interval(from: string, to: string): number {
  return mod(pitchClass(to) - pitchClass(from), 12);
}

/**
 * The pitch class `semitones` away from `note`. Returns a bare number, not a spelled
 * note: choosing a spelling needs a musical context (which key, which direction), and
 * that lives in the scale builders in `keys.ts`.
 */
export function transpose(note: string, semitones: number): number {
  return mod(pitchClass(note) + semitones, 12);
}
