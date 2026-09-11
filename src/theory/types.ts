/** Shared types for the theory core. */

/** Whether a key is treated as its major tonic or its relative minor. */
export type KeyQuality = 'major' | 'minor';

/** Triad qualities CAGED covers — the diminished triad is left out of scope. */
export type TriadQuality = 'major' | 'minor';

/** A chord's root and triad quality, before it's been placed on a key (no degree number yet). */
export interface UnplacedTriad {
  root: string;
  quality: TriadQuality;
}

/** One diatonic triad: spelled root, quality, and scale-degree number (1–7). */
export interface DiatonicTriad {
  root: string;
  quality: TriadQuality;
  number: number;
  /**
   * Set when this chord was resolved against a key it isn't actually diatonic to — either
   * its root doesn't belong to the key at all, or it shares a root with a diatonic degree
   * but not that degree's quality (see `resolveProgression`). Left unset for a genuine
   * diatonic triad.
   */
  outOfKey?: boolean;
}

/**
 * A pentatonic scale as three index-aligned arrays: spelled `notes`, their scale-degree
 * `degrees` (`'1'`, `'b3'`, …), and their `pitchClasses` (`0`–`11`).
 */
export interface Pentatonic {
  notes: string[];
  degrees: string[];
  pitchClasses: number[];
}
