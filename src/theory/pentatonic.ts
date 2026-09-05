/**
 * The major and minor pentatonic scales of a key: five notes, their scale degrees, and
 * their pitch classes.
 *
 * Each scale is a fixed shape relative to the tonic — a set of letter steps and semitone
 * offsets — so `pentatonicNotes` needs only the note helpers, not the full 7-note scale.
 * A major key and its relative minor produce the same five pitch classes.
 */

import { letterAt, parseNote, pitchClass, spellNote } from './notes';
import type { KeyQuality, Pentatonic } from './types';

interface PentatonicShape {
  /** Letter steps above the tonic letter for each of the five notes. */
  letterSteps: readonly number[];
  /** Semitones above the tonic for each of the five notes. */
  offsets: readonly number[];
  /** Scale-degree label for each of the five notes. */
  degrees: readonly string[];
}

const SHAPES: Record<KeyQuality, PentatonicShape> = {
  major: {
    letterSteps: [0, 1, 2, 4, 5],
    offsets: [0, 2, 4, 7, 9],
    degrees: ['1', '2', '3', '5', '6'],
  },
  minor: {
    letterSteps: [0, 2, 3, 4, 6],
    offsets: [0, 3, 5, 7, 10],
    degrees: ['1', 'b3', '4', '5', 'b7'],
  },
};

/** The pentatonic scale of `key` for the given `quality`, spelled for the key. */
export function pentatonicNotes(key: string, quality: KeyQuality): Pentatonic {
  const { letter } = parseNote(key);
  const tonicPc = pitchClass(key);
  const shape = SHAPES[quality];

  const notes = shape.letterSteps.map((step, i) =>
    spellNote(letterAt(letter, step), (tonicPc + shape.offsets[i]) % 12),
  );

  return {
    notes,
    degrees: [...shape.degrees],
    pitchClasses: notes.map(pitchClass),
  };
}
