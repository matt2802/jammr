/**
 * The instrument itself: standard tuning and the length of the neck the app draws.
 *
 * Shared by the fret-geometry modules (`caged`, `fretboard`) so there is one source of
 * truth for "what a guitar is". `<Fretboard>` keeps its own letter-form `DEFAULT_TUNING`
 * as a rendering-prop default — a separate concern from the pitch-class model here.
 */

import { pitchClass } from './notes';

/** Open-string pitch classes of standard tuning, indexed by `string - 1` (1 = high E). */
export const OPEN_STRING_PC: readonly number[] = ['E', 'B', 'G', 'D', 'A', 'E'].map(pitchClass);

/** Highest fret the app draws — a ~15-fret neck (spec §2). */
export const NECK_FRETS = 15;
