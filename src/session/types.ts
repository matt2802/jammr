/** The single `Session` object that drives jammr. */

import type { DiatonicTriad } from '../theory';

/** One chord in a progression: a spelled root, a triad quality, and a scale-degree number. */
export type Chord = DiatonicTriad;

/** A key and the scale-degree numbers to play in it. */
export interface Jam {
  key: string;
  numbers: readonly number[];
}

/** A set of scale notes that can be brought up on the solo neck. */
export type SoloHighlight = 'shape1' | 'shape4' | 'diagonal1' | 'diagonal4';

export interface Session {
  /** Major tonic, spelled for the key; the relative minor comes with it. */
  key: string;
  /** Ordered chord list — no bars, tempo, or rhythm. */
  progression: Chord[];
  /** Global neck position for the chord strip — an index into the key's CAGED ladder. */
  cagedPositionIndex: number;
  /** Slot → integer nudge applied on top of the global position for that one chord. */
  perChordShapeOverrides: Record<number, number>;
  /** True once a ready-made or custom jam has been started. */
  started: boolean;
  /** Whether the chord picker is open. */
  editing: boolean;
  /** The solo neck's switched-on highlights. Kept across jams and key changes. */
  soloHighlights: SoloHighlight[];
}

export type SessionAction =
  | { type: 'setKey'; key: string }
  | { type: 'appendChord'; chord: Chord }
  | { type: 'startJam'; jam: Jam }
  | { type: 'startCustom' }
  | { type: 'setEditing'; editing: boolean }
  | { type: 'toggleSoloHighlight'; highlight: SoloHighlight }
  | { type: 'removeChord'; slot: number }
  | { type: 'moveChord'; slot: number; delta: 1 | -1 }
  | { type: 'stepPosition'; delta: 1 | -1 }
  | { type: 'nudgeChord'; slot: number; delta: 1 | -1 };
