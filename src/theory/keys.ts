/**
 * The 12 selectable keys and their scales, spelled correctly.
 *
 * `MAJOR_KEYS` / `MINOR_KEYS` list one tonic per pitch class, in chromatic order from C —
 * the key dropdown's contents. Enharmonic pairs collapse to the spelling with the fewest
 * accidentals (D♭ over C♯, B over C♭); the two even ties keep the sharp (F♯ major, D♯
 * minor).
 *
 * `majorScale` still spells any of the 15 traditional keys: each scale walks seven
 * consecutive letters from the tonic and lets `spellNote` pick every accidental from the
 * pitch class the major-scale formula demands. That is what keeps F major on B♭ (not A♯)
 * and F♯ major on E♯ (not F).
 */

import { letterAt, parseNote, pitchClass, spellNote, transpose } from './notes';
import type { KeyQuality } from './types';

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

/**
 * Tonic of the relative major — a minor third above the minor tonic, spelled a third
 * up the alphabet (A minor → C, D♯ minor → F♯). The inverse of `relativeMinor`.
 */
export function relativeMajor(minorTonic: string): string {
  const { letter } = parseNote(minorTonic);
  return spellNote(letterAt(letter, 2), transpose(minorTonic, 3));
}

/** The 12 minor-key tonics, one per pitch class, chromatic from C. */
export const MINOR_KEYS: readonly string[] = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'Bb',
  'B',
];

/** Index a key list by pitch class — each list holds exactly one tonic per pitch class. */
function byPitchClass(keys: readonly string[]): readonly string[] {
  const tonics: string[] = [];
  for (const key of keys) tonics[pitchClass(key)] = key;
  return tonics;
}

const TONICS: Record<KeyQuality, readonly string[]> = {
  major: byPitchClass(MAJOR_KEYS),
  minor: byPitchClass(MINOR_KEYS),
};

/**
 * The tonic that spells `pc` the way `quality`'s key list spells it. Switching a session
 * between major and minor is a parallel-key flip, and this keeps the held pitch class on
 * a selectable key through it (E♭ major ⇄ D♯ minor).
 */
export function tonicFor(pc: number, quality: KeyQuality): string {
  return TONICS[quality][pc];
}
