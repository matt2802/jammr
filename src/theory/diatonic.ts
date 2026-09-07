/**
 * Diatonic triads of a key: the major and minor chords built by stacking thirds on each
 * scale degree, with their quality and scale-degree number.
 *
 * The diminished triad — degree 7 of a major key, degree 2 of a natural-minor key — is
 * left out, because CAGED is a major/minor system. So a major key yields six triads
 * numbered 1–6 and a minor key six numbered 1 and 3–7.
 *
 * Quality is read from the pitch-class gaps between root, third and fifth, so it does not
 * depend on how the notes are spelled.
 */

import { majorScale, relativeMajor } from './keys';
import { interval } from './notes';
import type { DiatonicTriad, KeyQuality, TriadQuality } from './types';

/** Triad quality including the diminished case, before diminished triads are dropped. */
type RawQuality = TriadQuality | 'diminished';

/** Scale-degree offsets that rotate a relative major's scale onto its relative minor. */
const NATURAL_MINOR_ROTATION = [5, 6, 0, 1, 2, 3, 4] as const;

/** Classify a triad from the semitone gap root→third and third→fifth. */
function triadQuality(rootToThird: number, thirdToFifth: number): RawQuality {
  if (rootToThird === 4 && thirdToFifth === 3) return 'major';
  if (rootToThird === 3 && thirdToFifth === 4) return 'minor';
  if (rootToThird === 3 && thirdToFifth === 3) return 'diminished';
  throw new Error(`non-diatonic triad: gaps ${rootToThird}, ${thirdToFifth}`);
}

/**
 * The seven spelled notes of `key`'s scale — major, or the natural minor of a minor key
 * (the relative major's scale rotated to start on the sixth degree, so A minor is C major
 * from A — no modes, no harmonic minor).
 */
function scaleFor(key: string, quality: KeyQuality): string[] {
  if (quality === 'major') return majorScale(key);
  const relative = majorScale(relativeMajor(key));
  return NATURAL_MINOR_ROTATION.map((degree) => relative[degree]);
}

/**
 * The major and minor diatonic triads of `key`, in scale order, numbered by scale degree
 * (1–7). The diminished triad on one degree is dropped, leaving six.
 */
export function diatonicTriads(key: string, quality: KeyQuality): DiatonicTriad[] {
  const scale = scaleFor(key, quality);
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
