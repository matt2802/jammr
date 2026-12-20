/**
 * Chord-name string → `{ root, quality }`. Triads only, spec's second entry point (typing
 * a progression). Matching is case-insensitive and tolerant of stray spacing — quality
 * suffixes are compared lowercased, so `Am`, `am`, and `AM` all read as A minor.
 */

import { formatNote, parseNote } from './notes';

export type ChordQuality = 'major' | 'minor' | 'diminished';

export interface ParsedChord {
  root: string;
  quality: ChordQuality;
}

/** Quality suffix → chord quality, matched case-insensitively (`'°'` is unaffected by case). */
const QUALITY_SUFFIXES: Record<string, ChordQuality> = {
  '': 'major',
  maj: 'major',
  m: 'minor',
  min: 'minor',
  '-': 'minor',
  dim: 'diminished',
  '°': 'diminished',
  o: 'diminished',
};

/** Root letter, its accidentals, then whatever's left as the quality suffix. */
const CHORD_TOKEN = /^([A-Ga-g])((?:#|♯|b|♭|x)*)(.*)$/;

/** Parse one chord-name token (`'Am'`, `'F#'`, `'Bdim'`, …) into a root and triad quality. */
export function parseChord(token: string): ParsedChord | null {
  const match = CHORD_TOKEN.exec(token.trim());
  if (!match) return null;
  const [, letter, accidentals, suffix] = match;
  const quality = QUALITY_SUFFIXES[suffix.toLowerCase()];
  if (quality === undefined) return null;
  return { root: formatNote(parseNote(letter + accidentals)), quality };
}

/**
 * Parse a whitespace/comma-separated progression string. Every token that fails to parse
 * is collected into `errors` rather than throwing on the first bad one, so the caller can
 * show the user everything wrong with what they typed at once.
 */
export function parseProgression(
  input: string,
): { chords: ParsedChord[] } | { errors: string[] } {
  const tokens = input.split(/[\s,]+/).filter((token) => token.length > 0);
  if (tokens.length === 0) return { errors: ['Type a progression, e.g. "Am F C G"'] };

  const chords: ParsedChord[] = [];
  const errors: string[] = [];
  for (const token of tokens) {
    const chord = parseChord(token);
    if (chord) chords.push(chord);
    else errors.push(`Couldn't parse "${token}"`);
  }
  return errors.length > 0 ? { errors } : { chords };
}
