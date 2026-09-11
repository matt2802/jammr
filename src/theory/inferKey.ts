/**
 * Chord list → ranked candidate keys, scored by diatonic fit. Compares pitch classes, not
 * spelling, so a progression typed with any enharmonic spelling still matches.
 *
 * A fully diatonic progression always ties a major key with its relative minor — they
 * share the same six diatonic triads (see `diatonicTriads`) — so ties are broken
 * deterministically rather than treated as an error. The first chord typed is usually the
 * tonic, so a tied candidate whose own tonic/quality matches it wins first; failing that,
 * major before minor, then alphabetically by tonic. That is what resolves `Am F C G` to A
 * minor (it opens on the tonic minor chord) but the same six chords reordered to start on
 * `C` to C major.
 */

import { diatonicTriads } from './diatonic';
import { MAJOR_KEYS, MINOR_KEYS } from './keys';
import { pitchClass } from './notes';
import type { DiatonicTriad, KeyQuality, UnplacedTriad } from './types';

export interface KeyCandidate {
  tonic: string;
  quality: KeyQuality;
  /** Fraction (0–1) of the input's distinct chords found in this key's diatonic triads. */
  score: number;
}

/** `pitchClass:quality` — a chord identity that doesn't depend on spelling. */
function chordId(chord: UnplacedTriad): string {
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

/** True if a candidate key's own tonic/quality is exactly the given chord. */
function isTonicOf(
  candidate: { tonic: string; quality: KeyQuality },
  chord: UnplacedTriad | undefined,
): boolean {
  return !!chord && chordId({ root: candidate.tonic, quality: candidate.quality }) === chordId(chord);
}

/**
 * Sort candidates by score descending; among ties, the candidate the first chord itself
 * names as tonic wins (the opening chord is usually the tonic — this is what tells a
 * major key apart from its tied relative minor); failing that, major before minor, then
 * alphabetically by tonic.
 */
function compareCandidates(
  a: KeyCandidate,
  b: KeyCandidate,
  firstChord: UnplacedTriad | undefined,
): number {
  if (a.score !== b.score) return b.score - a.score;
  const aIsTonic = isTonicOf(a, firstChord);
  const bIsTonic = isTonicOf(b, firstChord);
  if (aIsTonic !== bIsTonic) return aIsTonic ? -1 : 1;
  if (a.quality !== b.quality) return a.quality === 'major' ? -1 : 1;
  return a.tonic.localeCompare(b.tonic);
}

/** Rank all 24 candidate keys (12 major + 12 minor) by how well they fit `chords`. */
export function inferKey(chords: UnplacedTriad[]): {
  best: KeyCandidate;
  alternatives: KeyCandidate[];
} {
  if (chords.length === 0) throw new Error('inferKey requires at least one chord');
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
  ].sort((a, b) => compareCandidates(a, b, chords[0]));

  const [best, ...alternatives] = candidates;
  return { best, alternatives };
}

/**
 * Map parsed chords onto a candidate key's scale-degree numbers, producing the shape the
 * chord strip expects. A chord that matches the key's diatonic triad exactly takes that
 * triad's canonical spelling and number; one that shares a root but not the diatonic
 * quality (e.g. a `D` major typed over a `C` major key, where the diatonic triad is `Dm`)
 * keeps its parsed quality but borrows that root's scale-degree number, flagged
 * `outOfKey`; a root outside the key's scale entirely falls back to degree 1 rather than
 * failing, also flagged `outOfKey`, since CAGED grip selection only reads `root`/`quality`
 * and only the numeral label depends on `number`.
 */
export function resolveProgression(
  chords: UnplacedTriad[],
  candidate: { tonic: string; quality: KeyQuality },
): DiatonicTriad[] {
  const diatonic = diatonicTriads(candidate.tonic, candidate.quality);
  return chords.map((chord) => {
    const pc = pitchClass(chord.root);
    const exact = diatonic.find((d) => pitchClass(d.root) === pc && d.quality === chord.quality);
    if (exact) return exact;
    const sameRoot = diatonic.find((d) => pitchClass(d.root) === pc);
    return {
      root: chord.root,
      quality: chord.quality,
      number: sameRoot?.number ?? 1,
      outOfKey: true,
    };
  });
}
