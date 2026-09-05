/**
 * Diatonic triads of a key: the seven chords built by stacking thirds on each scale
 * degree, with their quality and Nashville number.
 *
 * Quality is read from the pitch-class gaps between root, third and fifth, so it does not
 * depend on how the notes are spelled.
 */

import { majorScale } from './keys';
import { interval } from './notes';
import type { DiatonicTriad, KeyQuality, TriadQuality } from './types';

/** Classify a triad from the semitone gap root→third and third→fifth. */
function triadQuality(rootToThird: number, thirdToFifth: number): TriadQuality {
  if (rootToThird === 4 && thirdToFifth === 3) return 'major';
  if (rootToThird === 3 && thirdToFifth === 4) return 'minor';
  if (rootToThird === 3 && thirdToFifth === 3) return 'diminished';
  throw new Error(`non-diatonic triad: gaps ${rootToThird}, ${thirdToFifth}`);
}

/**
 * The seven diatonic triads of `key`, in scale order, numbered 1–7.
 *
 * Only `'major'` is implemented. `'minor'` shares the machinery — rotate the relative
 * major's triads from the sixth degree — but is deferred until a phase needs it.
 */
export function diatonicTriads(key: string, quality: KeyQuality): DiatonicTriad[] {
  if (quality === 'minor') {
    throw new Error('minor diatonic triads not yet implemented');
  }

  const scale = majorScale(key);
  return scale.map((root, i) => {
    const third = scale[(i + 2) % 7];
    const fifth = scale[(i + 4) % 7];
    return {
      root,
      quality: triadQuality(interval(root, third), interval(third, fifth)),
      number: i + 1,
    };
  });
}
