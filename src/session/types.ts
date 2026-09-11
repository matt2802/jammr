/** The single `Session` object that drives the Jam Sheet (spec §4.3). */

import type { ChordToneRole, DiatonicTriad, KeyQuality } from '../theory';

/** One chord in a progression: a spelled root, a triad quality, and a scale-degree number. */
export type Chord = DiatonicTriad;

/** Whether chord labels read as Roman numerals or note names. */
export type LabelStyle = 'number' | 'name';

/** A multi-toggle subset shown on the pentatonic board (spec §3.3). */
export type PentatonicFilter = 'box1' | 'box4' | 'box1Diagonal' | 'box4Diagonal';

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
  /** Which subsets the pentatonic board emphasises — independent multi-toggles. */
  pentatonicFilters: PentatonicFilter[];
  /**
   * Which chord-tone degrees are lit on the pentatonic board. When a degree is on, every
   * progression chord's note at that degree is drawn in the chord's colour — independent
   * multi-toggles, not tied to any one slot.
   */
  chordToneDegrees: ChordToneRole[];
}

export type SessionAction =
  | { type: 'setKey'; key: string }
  | { type: 'setQuality'; quality: KeyQuality }
  | { type: 'setLabelStyle'; labelStyle: LabelStyle }
  | { type: 'appendChord'; chord: Chord }
  | { type: 'loadProgression'; key: string; quality: KeyQuality; progression: Chord[] }
  | { type: 'removeChord'; slot: number }
  | { type: 'moveChord'; slot: number; delta: 1 | -1 }
  | { type: 'stepPosition'; delta: 1 | -1 }
  | { type: 'nudgeChord'; slot: number; delta: 1 | -1 }
  | { type: 'togglePentatonicFilter'; filter: PentatonicFilter }
  | { type: 'toggleChordToneDegree'; degree: ChordToneRole };
