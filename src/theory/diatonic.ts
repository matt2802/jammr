/**
 * Diatonic triads of a major key: the major and minor chords built by stacking thirds on
 * each scale degree, with their quality and scale-degree number.
 *
 * The diminished triad on degree 7 is left out, because CAGED is a major/minor system. So
 * a key yields six triads numbered 1–6; the relative minor is the vi among them.
 *
 * Quality is read from the pitch-class gaps between root, third and fifth, so it does not
 * depend on how the notes are spelled.
 */

import { majorScale } from './keys';
import { interval } from './notes';
import type { DiatonicTriad, TriadQuality } from './types';

/** Classify a triad from the semitone gap root→third and third→fifth. */
function triadQuality(rootToThird: number, thirdToFifth: number): TriadQuality | 'diminished' {
  if (rootToThird === 4 && thirdToFifth === 3) return 'major';
  if (rootToThird === 3 && thirdToFifth === 4) return 'minor';
  if (rootToThird === 3 && thirdToFifth === 3) return 'diminished';
  throw new Error(`non-diatonic triad: gaps ${rootToThird}, ${thirdToFifth}`);
}

/**
 * The major and minor diatonic triads of `key` major, in scale order, numbered by scale
 * degree. The diminished triad is dropped, leaving six.
 */
export function diatonicTriads(key: string): DiatonicTriad[] {
  const scale = majorScale(key);
  return scale
    .map((root, i) => {
      const third = scale[(i + 2) % 7];
      const fifth = scale[(i + 4) % 7];
      return {
        root,
        quality: triadQuality(interval(root, third), interval(third, fifth)),
        number: i + 1,
      };
    })
    .filter((triad): triad is DiatonicTriad => triad.quality !== 'diminished');
}

/** The chords of `key` with these scale-degree numbers, in the order given. */
export function triadsForNumbers(key: string, numbers: readonly number[]): DiatonicTriad[] {
  const triads = diatonicTriads(key);
  return numbers.map((number) => {
    const triad = triads.find((t) => t.number === number);
    if (!triad) throw new Error(`no diatonic triad numbered ${number}`);
    return triad;
  });
}
