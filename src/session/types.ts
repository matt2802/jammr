/** The single `Session` object that drives the Jam Sheet (spec §4.3). */

import type { DiatonicTriad, KeyQuality } from '../theory';

/** One chord in a progression: a spelled root, a triad quality, and a scale-degree number. */
export type Chord = DiatonicTriad;

/** Whether chord labels read as Roman numerals or note names. */
export type LabelStyle = 'number' | 'name';

export interface Session {
  /** Tonic, spelled for the key. */
  key: string;
  quality: KeyQuality;
  /** Ordered chord list — no bars, tempo, or rhythm. */
  progression: Chord[];
  /** Global neck position for the chord strip — an index into the key's CAGED ladder. */
  cagedPositionIndex: number;
  /** Slot → integer nudge applied on top of the global position for that one chord. */
  perChordShapeOverrides: Record<number, number>;
  labelStyle: LabelStyle;
}

export type SessionAction =
  | { type: 'setKey'; key: string }
  | { type: 'setQuality'; quality: KeyQuality }
  | { type: 'setLabelStyle'; labelStyle: LabelStyle }
  | { type: 'appendChord'; chord: Chord }
  | { type: 'removeChord'; slot: number }
  | { type: 'moveChord'; slot: number; delta: 1 | -1 }
  | { type: 'stepPosition'; delta: 1 | -1 }
  | { type: 'nudgeChord'; slot: number; delta: 1 | -1 };
