/**
 * The major pentatonic scale of a key: five notes, their scale degrees, and their pitch
 * classes. The relative minor pentatonic is the same five notes, rooted on degree 6.
 *
 * The scale is a fixed shape relative to the tonic — a set of letter steps and semitone
 * offsets — so `pentatonicNotes` needs only the note helpers, not the full 7-note scale.
 */

import { letterAt, parseNote, pitchClass, spellNote } from './notes';
import type { Pentatonic } from './types';

/** Letter steps above the tonic letter for each of the five notes. */
const LETTER_STEPS = [0, 1, 2, 4, 5] as const;

/** Semitones above the tonic for each of the five notes. */
const OFFSETS = [0, 2, 4, 7, 9] as const;

/** Scale-degree label for each of the five notes. */
const DEGREES = ['1', '2', '3', '5', '6'] as const;

/** The major pentatonic scale of `key`, spelled for the key. */
export function pentatonicNotes(key: string): Pentatonic {
  const { letter } = parseNote(key);
  const tonicPc = pitchClass(key);

  const notes = LETTER_STEPS.map((step, i) =>
    spellNote(letterAt(letter, step), (tonicPc + OFFSETS[i]) % 12),
  );

  return {
    notes,
    degrees: [...DEGREES],
    pitchClasses: notes.map(pitchClass),
  };
}
