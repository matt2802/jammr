/**
 * Pure coordinate math for <Fretboard>. No DOM, no React — unit-tested directly.
 *
 * Orientation (see Fretboard.tsx for the full contract):
 * - Horizontal neck, headstock left: fretWindow[0] is the leftmost fret, increasing
 *   fret numbers go right.
 * - String 1 (high E) is drawn at the top, string 6 (low E) at the bottom.
 */

export type FretWindow = [start: number, end: number];

const MARGIN_LEFT = 40;
const MARGIN_RIGHT = 20;
const MARGIN_TOP = 20;
const MARGIN_BOTTOM = 24;
const FRET_SPACING = 60;
const STRING_SPACING = 30;
const STRING_COUNT = 6;
const OPEN_NOTE_OFFSET = 20;
const STRING_END_PAD = 10;

/** Frets that carry an inlay marker, and how many dots (1 = single, 2 = double at the octave). */
const INLAY_MARKER_FRETS: Record<number, 1 | 2> = {
  3: 1,
  5: 1,
  7: 1,
  9: 1,
  12: 2,
  15: 1,
};

/** x-coordinate of the fret wire at `fret`, within `window`. */
export function fretLineX(fret: number, window: FretWindow): number {
  return MARGIN_LEFT + (fret - window[0]) * FRET_SPACING;
}

/** y-coordinate of `string` (1 = high E, top .. 6 = low E, bottom). */
export function stringY(string: number): number {
  return MARGIN_TOP + (string - 1) * STRING_SPACING;
}

/** x-coordinate of a fretted note's dot: the midpoint of its fret space. */
function fretCenterX(fret: number, window: FretWindow): number {
  return fretLineX(fret, window) - FRET_SPACING / 2;
}

/** x-coordinate of a position dot: open notes sit left of the nut, fretted notes centred in their space. */
export function noteX(fret: number, window: FretWindow): number {
  return fret === 0 ? fretLineX(0, window) - OPEN_NOTE_OFFSET : fretCenterX(fret, window);
}

/**
 * x-range the string lines span: the same left offset an open note dot uses, out to a
 * little past the last fret wire. Single source of truth so the string lines and the
 * open-note dots never drift apart if the margins change.
 */
export function stringExtentX(window: FretWindow): [left: number, right: number] {
  return [
    fretLineX(window[0], window) - OPEN_NOTE_OFFSET,
    fretLineX(window[1], window) + STRING_END_PAD,
  ];
}

/** Inlay markers (fret + dot count) that fall within `window`, in ascending fret order. */
export function inlayFrets(window: FretWindow): { fret: number; dots: 1 | 2 }[] {
  const [start, end] = window;
  return Object.entries(INLAY_MARKER_FRETS)
    .map(([fret, dots]) => ({ fret: Number(fret), dots }))
    .filter(({ fret }) => fret >= start && fret <= end)
    .sort((a, b) => a.fret - b.fret);
}

/**
 * SVG path `d` for wedge `index` of `count` equal pie slices — a filled sector of the
 * circle radius `r` centred at (`cx`, `cy`), with slice 0 starting at 12 o'clock and slices
 * running clockwise. Used to show a board cell that is a chord tone for several chords at
 * once, one colour per slice.
 */
export function wedgePath(
  cx: number,
  cy: number,
  r: number,
  index: number,
  count: number,
): string {
  const round = (n: number) => Math.round(n * 1000) / 1000;
  const angle = (i: number) => -Math.PI / 2 + (i / count) * 2 * Math.PI;
  const a0 = angle(index);
  const a1 = angle(index + 1);
  const x0 = round(cx + r * Math.cos(a0));
  const y0 = round(cy + r * Math.sin(a0));
  const x1 = round(cx + r * Math.cos(a1));
  const y1 = round(cy + r * Math.sin(a1));
  const largeArc = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${largeArc} 1 ${x1} ${y1} Z`;
}

/** Pixel size of the <svg> viewBox for a given fret window (fixed string count). */
export function viewBox(window: FretWindow): { width: number; height: number } {
  const [start, end] = window;
  return {
    width: MARGIN_LEFT + (end - start) * FRET_SPACING + MARGIN_RIGHT,
    height: MARGIN_TOP + (STRING_COUNT - 1) * STRING_SPACING + MARGIN_BOTTOM,
  };
}
