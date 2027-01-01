export type Tuning = [string, string, string, string, string, string];

/** low string (E) first, high string (E) last — matches how a tuning is usually written. */
export const DEFAULT_TUNING: Tuning = ['E', 'A', 'D', 'G', 'B', 'E'];

export interface FretPosition {
  /** 1 = high E (top) .. 6 = low E (bottom). */
  string: number;
  /** 0 = open, drawn left of the nut. */
  fret: number;
  label?: string;
  /** Overrides the layer/default dot colour. */
  color?: string;
  /** 'root' and 'ring' (a hollow root) render visually distinct from a plain chord-tone dot. */
  variant?: 'dot' | 'root' | 'ring';
}

/** A shaded, labelled stretch of neck covering frets `startFret .. endFret`, both 1 or higher. */
export interface FretZone {
  startFret: number;
  endFret: number;
  label: string;
}

/** An arrow from one fretted note to another; both frets 1 or higher. */
export interface FretArrow {
  from: { string: number; fret: number };
  to: { string: number; fret: number };
}

export interface OverlayLayer {
  positions: FretPosition[];
  /** Default dot colour for this layer, used when a position has no `color`. */
  color?: string;
  /** Default 1. */
  opacity?: number;
}

export interface FretboardProps {
  /** Low → high, default EADGBE. */
  tuning?: Tuning;
  fretWindow: [start: number, end: number];
  positions?: FretPosition[];
  /** Default dot colour for `positions`, used when a position has no `color` of its own. */
  color?: string;
  /** Stacked after `positions`, each in its own <g opacity>. */
  overlays?: OverlayLayer[];
  /** Drawn behind the neck, labelled above it. */
  zones?: FretZone[];
  /** Drawn over the strings, under the dots. */
  arrows?: FretArrow[];
  showStringLabels?: boolean;
  /** Accessible description; by default the fret range. */
  label?: string;
  className?: string;
}
