/**
 * The 15 major keys and their scales, spelled correctly.
 *
 * Each scale is built by walking seven consecutive letters from the tonic and letting
 * `spellNote` pick every accidental from the pitch class the major-scale formula demands.
 * That is what keeps F major on B♭ (not A♯) and F♯ major on E♯ (not F).
 */

import { letterAt, parseNote, pitchClass, spellNote } from './notes';

/** All 15 major keys, sharps then flats, spelled as their tonic. */
export const MAJOR_KEYS: readonly string[] = [
  'C',
  'G',
  'D',
  'A',
  'E',
  'B',
  'F#',
  'C#',
  'F',
  'Bb',
  'Eb',
  'Ab',
  'Db',
  'Gb',
  'Cb',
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
