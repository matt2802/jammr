/**
 * Pure coordinate math for <Fretboard>. No DOM, no React — unit-tested directly.
 *
 * Orientation (see Fretboard.tsx for the full contract):
 * - Horizontal neck, headstock left: fretWindow[0] is the leftmost fret, increasing
 *   fret numbers go right.
 * - String 1 (high E) is drawn at the top, string 6 (low E) at the bottom.
 */

export type FretWindow = [start: number, end: number];

/** Radius of a plain chord-tone or scale dot. */
export const DOT_RADIUS = 13;
/** A root is ringed in white, which straddles its edge and leaves `DOT_RADIUS` of colour. */
export const ROOT_RADIUS = 14;
export const ROOT_STROKE = 2;
/** A hollow root, whose coloured outline also ends `DOT_RADIUS` from its centre. */
export const RING_RADIUS = DOT_RADIUS - ROOT_STROKE / 2;
/** The furthest any dot reaches from its centre, stroke included. */
export const DOT_REACH = ROOT_RADIUS + ROOT_STROKE / 2;

const MARGIN_LEFT = 52;
const MARGIN_RIGHT = 20;
const MARGIN_TOP = 20;
const MARGIN_BOTTOM = 30;
const FRET_SPACING = 60;
const STRING_SPACING = 30;
const STRING_COUNT = 6;
const OPEN_NOTE_OFFSET = 20;
const STRING_END_PAD = 10;
/** Space between a string letter and an open-string dot. */
const STRING_LABEL_GAP = 3;
/** Width to allow for a string letter. */
const STRING_LABEL_WIDTH = 11;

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

/** Right edge of the string letters: clear of an open-string dot. */
export function stringLabelX(window: FretWindow): number {
  return stringExtentX(window)[0] - DOT_REACH - STRING_LABEL_GAP;
}

/** Left edge of the fret number: under the string letters, well clear of the first fret's dots. */
export function fretNumberX(window: FretWindow): number {
  return stringLabelX(window) - STRING_LABEL_WIDTH;
}

/** The frets `window` shows, in words. Its first wire is the edge of the board, not a fret. */
export function describeFrets([start, end]: FretWindow): string {
  return start === 0 ? `open to fret ${end}` : `frets ${start + 1} to ${end}`;
}

/** Inlay markers (fret + dot count) whose fret space `window` shows, in ascending order. */
export function inlayFrets(window: FretWindow): { fret: number; dots: 1 | 2 }[] {
  const [start, end] = window;
  return Object.entries(INLAY_MARKER_FRETS)
    .map(([fret, dots]) => ({ fret: Number(fret), dots }))
    .filter(({ fret }) => fret > start && fret <= end)
    .sort((a, b) => a.fret - b.fret);
}

/** Pixel size of the <svg> viewBox for a given fret window (fixed string count). */
export function viewBox(window: FretWindow): { width: number; height: number } {
  const [start, end] = window;
  return {
    width: MARGIN_LEFT + (end - start) * FRET_SPACING + MARGIN_RIGHT,
    height: MARGIN_TOP + (STRING_COUNT - 1) * STRING_SPACING + MARGIN_BOTTOM,
  };
}
