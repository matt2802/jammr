/** Shared types for the theory core. */

/** Whether a key is treated as its major tonic or its relative minor. */
export type KeyQuality = 'major' | 'minor';

/** Triad qualities that occur in diatonic harmony. */
export type TriadQuality = 'major' | 'minor' | 'diminished';

/** One diatonic triad: spelled root, quality, and Nashville number (1–7). */
export interface DiatonicTriad {
  root: string;
  quality: TriadQuality;
  number: number;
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
