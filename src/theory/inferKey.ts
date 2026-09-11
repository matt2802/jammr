/**
 * Chord list → ranked candidate keys, scored by diatonic fit. Compares pitch classes, not
 * spelling, so a progression typed with any enharmonic spelling still matches.
 *
 * A fully diatonic progression always ties a major key with its relative minor — they
 * share the same six diatonic triads (see `diatonicTriads`) — so ties are broken
 * deterministically (major before minor, then alphabetically by tonic) rather than
 * treated as an error. That is what resolves `Am F C G` to C major over the tied A minor.
 */

import { diatonicTriads } from './diatonic';
import { MAJOR_KEYS, MINOR_KEYS } from './keys';
import { pitchClass } from './notes';
import type { DiatonicTriad, KeyQuality } from './types';

export interface KeyCandidate {
  tonic: string;
  quality: KeyQuality;
  /** Fraction (0–1) of the input's distinct chords found in this key's diatonic triads. */
  score: number;
}

/** `pitchClass:quality` — a chord identity that doesn't depend on spelling. */
function chordId(chord: { root: string; quality: 'major' | 'minor' }): string {
  return `${pitchClass(chord.root)}:${chord.quality}`;
}

function scoreCandidate(
  tonic: string,
  quality: KeyQuality,
  chordIds: ReadonlySet<string>,
): number {
  const diatonicIds = new Set(diatonicTriads(tonic, quality).map(chordId));
  let matched = 0;
  for (const id of chordIds) if (diatonicIds.has(id)) matched += 1;
  return matched / chordIds.size;
}

/** Sort candidates by score descending, then major before minor, then alphabetically. */
function compareCandidates(a: KeyCandidate, b: KeyCandidate): number {
  if (a.score !== b.score) return b.score - a.score;
  if (a.quality !== b.quality) return a.quality === 'major' ? -1 : 1;
  return a.tonic.localeCompare(b.tonic);
}

/** Rank all 24 candidate keys (12 major + 12 minor) by how well they fit `chords`. */
export function inferKey(chords: { root: string; quality: 'major' | 'minor' }[]): {
  best: KeyCandidate;
  alternatives: KeyCandidate[];
} {
  const chordIds = new Set(chords.map(chordId));
  const candidates: KeyCandidate[] = [
    ...MAJOR_KEYS.map((tonic) => ({
      tonic,
      quality: 'major' as const,
      score: scoreCandidate(tonic, 'major', chordIds),
    })),
    ...MINOR_KEYS.map((tonic) => ({
      tonic,
      quality: 'minor' as const,
      score: scoreCandidate(tonic, 'minor', chordIds),
    })),
  ].sort(compareCandidates);

  const [best, ...alternatives] = candidates;
  return { best, alternatives };
}

/**
 * Map parsed chords onto a candidate key's scale-degree numbers, producing the shape the
 * chord strip expects. A chord that matches the key's diatonic triad exactly takes that
 * triad's canonical spelling and number; one that shares a root but not the diatonic
 * quality (e.g. a `D` major typed over a `C` major key, where the diatonic triad is `Dm`)
 * keeps its parsed quality but borrows that root's scale-degree number; a root outside the
 * key's scale entirely falls back to degree 1 rather than failing, since CAGED grip
 * selection only reads `root`/`quality` and only the numeral label depends on `number`.
 */
export function resolveProgression(
  chords: { root: string; quality: 'major' | 'minor' }[],
  candidate: { tonic: string; quality: KeyQuality },
): DiatonicTriad[] {
  const diatonic = diatonicTriads(candidate.tonic, candidate.quality);
  return chords.map((chord) => {
    const pc = pitchClass(chord.root);
    const exact = diatonic.find((d) => pitchClass(d.root) === pc && d.quality === chord.quality);
    if (exact) return exact;
    const sameRoot = diatonic.find((d) => pitchClass(d.root) === pc);
    return { root: chord.root, quality: chord.quality, number: sameRoot?.number ?? 1 };
  });
}
