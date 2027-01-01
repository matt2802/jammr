/**
 * The 12 selectable keys and their scales, spelled correctly.
 *
 * `MAJOR_KEYS` lists one major tonic per pitch class, in chromatic order from C — the key
 * picker's contents. Enharmonic pairs collapse to the spelling with the fewest accidentals
 * (D♭ over C♯, B over C♭); the even tie keeps the sharp (F♯ major).
 *
 * `majorScale` still spells any of the 15 traditional keys: each scale walks seven
 * consecutive letters from the tonic and lets `spellNote` pick every accidental from the
 * pitch class the major-scale formula demands. That is what keeps F major on B♭ (not A♯)
 * and F♯ major on E♯ (not F).
 */

import { letterAt, parseNote, pitchClass, spellNote } from './notes';

/** The 12 major-key tonics, one per pitch class, chromatic from C. */
export const MAJOR_KEYS: readonly string[] = [
  'C',
  'Db',
  'D',
  'Eb',
  'E',
  'F',
  'F#',
  'G',
  'Ab',
  'A',
  'Bb',
  'B',
];

/** Semitones above the tonic for each degree of a major scale. */
const MAJOR_SCALE_INTERVALS = [0, 2, 4, 5, 7, 9, 11] as const;

/** The seven notes of `tonic` major, spelled on consecutive letters from the tonic. */
export function majorScale(tonic: string): string[] {
  const { letter } = parseNote(tonic);
  const tonicPc = pitchClass(tonic);
  return MAJOR_SCALE_INTERVALS.map((semitones, degree) =>
    spellNote(letterAt(letter, degree), (tonicPc + semitones) % 12),
  );
}

/** Tonic of the relative minor — the sixth degree of the major scale (C major → A). */
export function relativeMinor(tonic: string): string {
  return majorScale(tonic)[5];
}
