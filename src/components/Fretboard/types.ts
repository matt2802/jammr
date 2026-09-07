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
  /** 'root' renders visually distinct from a plain chord-tone dot. */
  variant?: 'dot' | 'root';
  /**
   * Chord-tone highlight: one filled circle per colour, drawn as an equal pie split when
   * there is more than one (a cell that is a chord tone for several chords at once).
   * Overrides `variant` / `label`.
   */
  wedges?: string[];
  /**
   * Off-scale chord-tone highlight: concentric hollow rings, one per colour, outermost
   * first. Overrides `variant` / `label`.
   */
  rings?: string[];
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
  showStringLabels?: boolean;
  className?: string;
}
