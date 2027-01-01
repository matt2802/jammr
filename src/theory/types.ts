/** Shared types for the theory core. */

/** Triad qualities CAGED covers — the diminished triad is left out of scope. */
export type TriadQuality = 'major' | 'minor';

/** One diatonic triad: spelled root, quality, and scale-degree number (1–6). */
export interface DiatonicTriad {
  root: string;
  quality: TriadQuality;
  number: number;
}

/**
 * A pentatonic scale as three index-aligned arrays: spelled `notes`, their scale-degree
 * `degrees` (`'1'`, `'2'`, …), and their `pitchClasses` (`0`–`11`).
 */
export interface Pentatonic {
  notes: string[];
  degrees: string[];
  pitchClasses: number[];
}
