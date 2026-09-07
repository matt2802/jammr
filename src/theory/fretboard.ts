/**
 * Layer 3 geometry: the key's pentatonic scale mapped across the full neck, plus the two
 * landmark boxes (shape 1 and shape 4) and the two diagonal extensions that stretch each
 * box across the neck.
 *
 * The landmark system numbers its five box positions from the *minor* pentatonic root, so
 * a major key is anchored on its relative minor: C major and A minor share every box on
 * the neck and differ only in which dots are roots.
 */

import { mod, pitchClass } from './notes';
import { relativeMinor } from './keys';
import { pentatonicNotes } from './pentatonic';
import { NECK_FRETS, OPEN_STRING_PC } from './tuning';
import type { KeyQuality } from './types';

/** Highest fret the board draws. Re-exported under the board's own name for its callers. */
export const BOARD_FRETS = NECK_FRETS;

/** Span of a landmark box, in frets: `[start, start + BOX_SPAN]` inclusive. */
const BOX_SPAN = 3;

/** Semitones from box position 1 up to box position 4. */
const SHAPE_4_OFFSET = 7;

/** One pentatonic tone placed on the neck. */
export interface BoardTone {
  /** 1 = high E … 6 = low E (matches `<Fretboard>`). */
  string: number;
  /** 0 = open … `BOARD_FRETS`. */
  fret: number;
  pitchClass: number;
  /** Scale-degree label, index-aligned with the key's pentatonic (`'1'`, `'b3'`, …). */
  degree: string;
  /** The tonic — `degree === '1'`. */
  isRoot: boolean;
}

/** Identity of a string/fret cell, for deduping and set membership. */
export function cellKey({ string, fret }: { string: number; fret: number }): string {
  return `${string}:${fret}`;
}

/** Every pentatonic tone of `key` / `quality` on all six strings, frets 0–`BOARD_FRETS`. */
export function pentatonicBoard(key: string, quality: KeyQuality): BoardTone[] {
  const { degrees, pitchClasses } = pentatonicNotes(key, quality);
  const tones: BoardTone[] = [];
  for (let string = 1; string <= 6; string++) {
    for (let fret = 0; fret <= BOARD_FRETS; fret++) {
      const pc = mod(OPEN_STRING_PC[string - 1] + fret, 12);
      const degreeIndex = pitchClasses.indexOf(pc);
      if (degreeIndex === -1) continue;
      const degree = degrees[degreeIndex];
      tones.push({ string, fret, pitchClass: pc, degree, isRoot: degree === '1' });
    }
  }
  return tones;
}

/** Pitch class of the minor-pentatonic root — the tonic itself, or its relative minor's. */
function minorRootPc(key: string, quality: KeyQuality): number {
  return quality === 'minor' ? pitchClass(key) : pitchClass(relativeMinor(key));
}

/** Fret of the minor-pentatonic root on the low E string, before any octave fitting. */
function minorRootFret(key: string, quality: KeyQuality): number {
  return mod(minorRootPc(key, quality) - OPEN_STRING_PC[5], 12);
}

/** Of `start` and its two neighbouring octaves, the one `score` rates highest. */
function bestOctave(start: number, score: (n: number) => number): number {
  let best = start;
  for (const candidate of [start - 12, start + 12]) {
    if (score(candidate) > score(best)) best = candidate;
  }
  return best;
}

/**
 * How much of `[start, start + BOX_SPAN]` lands on the neck, minus a nudge for windows that
 * sit on the nut — so a box with an equally playable octave up the neck takes that rather
 * than lean on open strings.
 */
function windowOverlap(start: number): number {
  const onNeck = Math.min(start + BOX_SPAN, BOARD_FRETS) - Math.max(start, 0);
  return start <= 0 ? onNeck - 0.5 : onNeck;
}

/** The fret window a landmark shape spans, placed on the neck. */
export function boxWindow(key: string, quality: KeyQuality, shape: 1 | 4): [number, number] {
  const natural = minorRootFret(key, quality) + (shape === 1 ? 0 : SHAPE_4_OFFSET);
  const start = bestOctave(natural, windowOverlap);
  return [start, start + BOX_SPAN];
}

/** The scale tones inside a landmark shape's fret window. */
export function landmarkBox(key: string, quality: KeyQuality, shape: 1 | 4): BoardTone[] {
  const [lo, hi] = boxWindow(key, quality, shape);
  return pentatonicBoard(key, quality).filter((t) => t.fret >= lo && t.fret <= hi);
}

/**
 * The two diagonal extensions, as fret offsets from `minorRootFret`, indexed by
 * `string - 1` (string 1 first). Each is a fixed "learn it once" shape: three scale tones
 * on its root strings, two on the strings that bridge between them. Box 1's roots land on
 * strings 6·4·2 and it runs from the nut up through shape 1; box 4's roots land on strings
 * 5·3·1 and it climbs from shape 1 up through shape 4 and off the top of the neck.
 */
const DIAGONAL_OFFSETS: Record<1 | 4, readonly (readonly number[])[]> = {
  1: [
    [3, 5, 7], // string 1
    [3, 5], // string 2
    [0, 2, 4], // string 3
    [0, 2], // string 4
    [-2, 0, 2], // string 5
    [-2, 0], // string 6
  ],
  4: [
    [10, 12], // string 1
    [8, 10, 12], // string 2
    [7, 9], // string 3
    [5, 7, 9], // string 4
    [5, 7], // string 5
    [3, 5, 7], // string 6
  ],
};

/** Cells of a diagonal shape's tones when anchored at `anchor`, dropping any off the neck. */
function diagonalCells(shape: 1 | 4, anchor: number): { string: number; fret: number }[] {
  const cells: { string: number; fret: number }[] = [];
  DIAGONAL_OFFSETS[shape].forEach((offsets, index) => {
    for (const offset of offsets) {
      const fret = anchor + offset;
      if (fret >= 0 && fret <= BOARD_FRETS) cells.push({ string: index + 1, fret });
    }
  });
  return cells;
}

/**
 * How well a placement fits: tones that land on the neck, but open strings don't count. A
 * diagonal is a moveable shape, so an octave that frets every note beats one that leans on
 * open strings even when the open placement would show a note or two more.
 */
function diagonalFitScore(shape: 1 | 4, anchor: number): number {
  return diagonalCells(shape, anchor).filter((cell) => cell.fret !== 0).length;
}

/**
 * The scale tones of a landmark shape's diagonal extension. The fixed shape repeats every
 * octave; we draw the single placement that fits the neck best — most fretted tones, open
 * strings discounted — so a shape whose natural octave spills off the top (F♯'s box 4) or
 * sits on the nut (G's box 1) shifts to the octave that plays cleanly. Tones still past
 * fret 0 or `BOARD_FRETS` are dropped.
 */
export function diagonalExtension(
  key: string,
  quality: KeyQuality,
  shape: 1 | 4,
): BoardTone[] {
  const anchor = bestOctave(minorRootFret(key, quality), (n) => diagonalFitScore(shape, n));
  const wanted = new Set(diagonalCells(shape, anchor).map(cellKey));
  return pentatonicBoard(key, quality).filter((t) => wanted.has(cellKey(t)));
}
