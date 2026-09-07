/**
 * Practical CAGED shape geometry: for a root + shape, the string/fret positions of a full
 * movable grip in standard tuning, plus the helpers the chord strip needs to pick a
 * coherent set of grips for a progression and step it up or down the neck.
 *
 * The movable pool is **E / A / D** — the barre grips a player actually reaches for. The
 * **C and G** shapes are added too but **only at the open position** (their full barre
 * versions are awkward and their tones sit beside the A/D shapes anyway), so open C and
 * open G chords are available while the strip still steps between practical E/A/D
 * positions.
 *
 * Each shape is a hand-written table of `{ string, fretOffset, degree }` — the fixed
 * fingering pattern, offsets measured up from the barre. Realising a shape for a root is
 * one transposition: find the barre fret that lands the pattern's root on the right pitch
 * class, then add each offset. Octave placements are the same pattern shifted +12.
 *
 * CAGED is a major/minor system — diminished chords are out of scope.
 */

import { mod, pitchClass } from './notes';
import type { DiatonicTriad, KeyQuality, TriadQuality } from './types';

export type CagedShape = 'E' | 'A' | 'G' | 'C' | 'D';
export type CagedDegree = '1' | '3' | '5' | 'b3';

/** One string of a CAGED shape: which chord tone it plays and how far above the barre. */
interface ShapeString {
  /** 1 = high E .. 6 = low E. */
  string: number;
  /** Frets above the barre. */
  fretOffset: number;
  degree: CagedDegree;
  /**
   * An extension tone outside the compact 3-string core triad — the A shape's bass root
   * and high 5th, the D shape's bass root. Always drawn when it fits the strip window,
   * dropped when keeping it would push the grip out of a clean shared solve.
   */
  optional?: boolean;
}

type ShapeDef = readonly ShapeString[];

interface ShapeSpec {
  /** The major fingering, offsets measured up from the barre. */
  major: ShapeDef;
  /**
   * Movable shapes barre anywhere up the neck. C and G are open-position only, and for
   * the same reason carry no minor form — a barred Cm/Gm shape is not a grip anyone plays.
   */
  movable: boolean;
}

/** One tone of a grip: which string, which fret, and which chord tone it sounds. */
export interface GripTone {
  /** 1 = high E .. 6 = low E. */
  string: number;
  /** 0 = open. */
  fret: number;
  degree: CagedDegree;
}

/** A realised grip: concrete positions plus where it sits on the neck. */
export interface Grip {
  shape: CagedShape;
  /** Every tone of the grip, extensions included, in string order. */
  positions: GripTone[];
  /** The mandatory tones — a compact triad on three adjacent strings, no gaps. */
  core: GripTone[];
  /** The extension tones (bass root, high 5th) — shown when they fit. */
  optional: GripTone[];
  /** The barre fret (the shape's transposition anchor); `0` for an open-position grip. */
  baseFret: number;
}

/** A ~15-fret neck. */
const NECK_FRETS = 15;
/** The strip's fret zone is a fixed 5 fret spaces wide. */
const ZONE_SPAN = 5;

/** Semitones above the root for each chord-tone degree. */
const DEGREE_SEMITONES: Record<CagedDegree, number> = {
  '1': 0,
  '3': 4,
  b3: 3,
  '5': 7,
};

/** Open-string pitch classes of standard tuning, indexed by `string - 1` (1 = high E). */
const OPEN_STRING_PC: readonly number[] = ['E', 'B', 'G', 'D', 'A', 'E'].map(pitchClass);

/** Practical shape order, strongest landing grip first — also the practical-rank ladder. */
export const CAGED_ORDER: readonly CagedShape[] = ['E', 'A', 'G', 'C', 'D'];

/**
 * The major fingering of each shape, following Dustin Hofsess' practical shapes. Offsets
 * reproduce the open chords at barre 0: E `0 2 2 1 0 0`, A `x 0 2 2 2 0`, G `3 2 0 0 0 3`,
 * C `x 3 2 0 1 0`, D `x x 0 2 3 2`.
 *
 * The E shape is played whole. Every other shape's core is a compact triad on three
 * adjacent strings (A/G → strings 4-3-2, C/D → strings 3-2-1); bass roots and doubled
 * tones on the outer strings are extensions.
 */
const SHAPES: Record<CagedShape, ShapeSpec> = {
  E: {
    movable: true,
    major: [
      { string: 6, fretOffset: 0, degree: '1' },
      { string: 5, fretOffset: 2, degree: '5' },
      { string: 4, fretOffset: 2, degree: '1' },
      { string: 3, fretOffset: 1, degree: '3' },
      { string: 2, fretOffset: 0, degree: '5' },
      { string: 1, fretOffset: 0, degree: '1' },
    ],
  },
  A: {
    movable: true,
    major: [
      { string: 5, fretOffset: 0, degree: '1', optional: true },
      { string: 4, fretOffset: 2, degree: '5' },
      { string: 3, fretOffset: 2, degree: '1' },
      { string: 2, fretOffset: 2, degree: '3' },
      { string: 1, fretOffset: 0, degree: '5', optional: true },
    ],
  },
  G: {
    movable: false,
    major: [
      { string: 6, fretOffset: 3, degree: '1', optional: true },
      { string: 5, fretOffset: 2, degree: '3', optional: true },
      { string: 4, fretOffset: 0, degree: '5' },
      { string: 3, fretOffset: 0, degree: '1' },
      { string: 2, fretOffset: 0, degree: '3' },
      { string: 1, fretOffset: 3, degree: '1', optional: true },
    ],
  },
  C: {
    movable: false,
    major: [
      { string: 5, fretOffset: 3, degree: '1', optional: true },
      { string: 4, fretOffset: 2, degree: '3', optional: true },
      { string: 3, fretOffset: 0, degree: '5' },
      { string: 2, fretOffset: 1, degree: '1' },
      { string: 1, fretOffset: 0, degree: '3' },
    ],
  },
  D: {
    movable: true,
    major: [
      { string: 4, fretOffset: 0, degree: '1', optional: true },
      { string: 3, fretOffset: 2, degree: '5' },
      { string: 2, fretOffset: 3, degree: '1' },
      { string: 1, fretOffset: 2, degree: '3' },
    ],
  },
};

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

/** Practical rank of a shape: its index in `CAGED_ORDER`, 0 = the strongest landing grip. */
export function practicalRank(shape: CagedShape): number {
  return CAGED_ORDER.indexOf(shape);
}

/**
 * The fingering for a shape at a quality. A minor shape is the major one with its third
 * flattened a fret — that single substitution is the whole difference, so only the major
 * patterns are written out above.
 */
function shapeDef(shape: CagedShape, quality: TriadQuality): ShapeDef {
  const { major } = SHAPES[shape];
  if (quality === 'major') return major;
  return major.map((s) =>
    s.degree === '3' ? { ...s, degree: 'b3' as const, fretOffset: s.fretOffset - 1 } : s,
  );
}

/** Which shapes are in the pool for a quality, in canonical order. */
function poolFor(quality: TriadQuality): CagedShape[] {
  return CAGED_ORDER.filter((shape) => quality === 'major' || SHAPES[shape].movable);
}

/** Every neck placement of one shape realised for `rootPc`, low to high. */
function realiseShape(shape: CagedShape, quality: TriadQuality, rootPc: number): Grip[] {
  const def = shapeDef(shape, quality);

  // The barre fret that lands the pattern's first tone on its target pitch class. Every
  // other string then lines up too — that is what makes the pattern a valid shape.
  const anchor = def[0];
  const anchorPc = mod(rootPc + DEGREE_SEMITONES[anchor.degree], 12);
  const baseBarre = mod(anchorPc - OPEN_STRING_PC[anchor.string - 1] - anchor.fretOffset, 12);

  // An open-only shape has no barre placements: the loop runs once if the shape already
  // lands open, and not at all otherwise.
  const topBarre = SHAPES[shape].movable ? NECK_FRETS : 0;

  const grips: Grip[] = [];
  for (let barre = baseBarre; barre <= topBarre; barre += 12) {
    const frets = def.map((d) => barre + d.fretOffset);
    if (Math.max(...frets) > NECK_FRETS) break;

    const positions: GripTone[] = def.map((d, i) => ({
      string: d.string,
      fret: frets[i],
      degree: d.degree,
    }));

    grips.push({
      shape,
      positions,
      core: positions.filter((_, i) => !def[i].optional),
      optional: positions.filter((_, i) => def[i].optional),
      baseFret: Math.min(...frets),
    });
  }
  return grips;
}

/** Every CAGED grip for a root, across the quality's shape pool, sorted low to high. */
export function shapesForRoot(rootPc: number, quality: TriadQuality): Grip[] {
  return poolFor(quality)
    .flatMap((shape) => realiseShape(shape, quality, rootPc))
    .sort((a, b) => a.baseFret - b.baseFret || practicalRank(a.shape) - practicalRank(b.shape));
}

/**
 * The "solved" neck positions for a key — the `baseFret` of every shape placement for the
 * tonic across the neck, ascending and deduped. `positionIndex` indexes this ladder; the
 * global control only ever lands the strip on one of these, so every chord gets a clean
 * practical grip near its neighbours.
 */
export function cagedTargets(keyPc: number, quality: KeyQuality): number[] {
  return [...new Set(shapesForRoot(keyPc, quality).map((g) => g.baseFret))];
}

/** How many rungs the key's CAGED ladder has — the range `positionIndex` moves over. */
export function positionCount(keyPc: number, quality: KeyQuality): number {
  return cagedTargets(keyPc, quality).length;
}

/**
 * One chord's grip options at a neck position: every candidate low to high, the index the
 * automatic choice lands on (the grip nearest the target fret, ties going to the stronger
 * shape), and the grip actually shown once `override` — a nudge relative to `autoIndex` —
 * has been applied and clamped to the list.
 */
export interface GripChoice {
  candidates: Grip[];
  autoIndex: number;
  /** The candidate on screen: `autoIndex + override`, clamped. */
  index: number;
  grip: Grip;
}

export function gripChoices(
  chord: DiatonicTriad,
  keyPc: number,
  quality: KeyQuality,
  positionIndex: number,
  override = 0,
): GripChoice {
  const targets = cagedTargets(keyPc, quality);
  const target = targets[clamp(positionIndex, 0, targets.length - 1)];
  const candidates = shapesForRoot(pitchClass(chord.root), chord.quality);

  const distance = (g: Grip) => Math.abs(g.baseFret - target);
  const best = candidates.reduce((a, b) =>
    distance(b) < distance(a) ||
    (distance(b) === distance(a) && practicalRank(b.shape) < practicalRank(a.shape))
      ? b
      : a,
  );

  const autoIndex = candidates.indexOf(best);
  const index = clamp(autoIndex + override, 0, candidates.length - 1);
  return { candidates, autoIndex, index, grip: candidates[index] };
}

/**
 * One grip per chord, all near the neck position `positionIndex`, so the set stays
 * coherent (few neck jumps). `overrides` nudges a single slot to an adjacent grip up
 * (`+1`) or down (`-1`) the neck without disturbing the rest.
 */
export function gripsForProgression(
  progression: readonly DiatonicTriad[],
  keyPc: number,
  quality: KeyQuality,
  positionIndex: number,
  overrides: Record<number, number> = {},
): GripChoice[] {
  return progression.map((chord, slot) =>
    gripChoices(chord, keyPc, quality, positionIndex, overrides[slot] ?? 0),
  );
}

/** True if a fret can be drawn inside `window` — an open string only when the nut is shown. */
function fretFits(fret: number, [start, end]: [number, number]): boolean {
  return fret === 0 ? start === 0 : fret > start && fret <= end;
}

/** How a grip is drawn: its 5-fret window and the tones that fit it (core + fitting extensions). */
export interface DrawnGrip {
  window: [number, number];
  positions: GripTone[];
}

/** Fret spread of a set's mandatory tones (ignoring open strings). */
function coreSpread(grips: readonly Grip[]): number {
  const frets = grips.flatMap((g) => g.core.map((p) => p.fret)).filter((f) => f > 0);
  return frets.length ? Math.max(...frets) - Math.min(...frets) : 0;
}

/**
 * A single 5-fret window that holds every grip's mandatory tones, or `null` if those
 * tones spread past five frets. Framed to sit as low as its extension tones want (so they
 * can be drawn) without ever pushing a mandatory tone out — the lowest drawable tone ends
 * up in the first fret space, no empty column before it.
 */
function sharedWindow(grips: readonly Grip[]): [number, number] | null {
  const mandatory = grips.flatMap((g) => g.core.map((p) => p.fret));
  const hi = Math.max(...mandatory);

  // Any open string (nut, or an open-string extension) → sit at the nut so it can be drawn.
  const hasOpen = grips.some((g) => g.positions.some((p) => p.fret === 0));
  if (hasOpen) return hi <= ZONE_SPAN ? [0, ZONE_SPAN] : null;

  const lo = Math.min(...mandatory);
  if (hi - lo >= ZONE_SPAN) return null; // mandatory tones spread past a 5-fret window

  const lowestNote = Math.min(...grips.flatMap((g) => g.positions.map((p) => p.fret)));
  const start = clamp(lowestNote - 1, hi - ZONE_SPAN, lo - 1);
  return [start, start + ZONE_SPAN];
}

function drawIn(grip: Grip, window: [number, number]): DrawnGrip {
  return {
    window,
    positions: [...grip.core, ...grip.optional.filter((p) => fretFits(p.fret, window))],
  };
}

/**
 * Lay a strip of grips out for drawing: mandatory tones are always shown; the strip
 * shares one 5-fret window whenever the mandatory tones fit one, maximising the extension
 * tones on show. When they do not fit, the most outlying grip is given its own window and
 * the rest are re-solved — repeatedly, until every grip has a window.
 */
export function solveStrip(grips: readonly Grip[]): DrawnGrip[] {
  const out = new Array<DrawnGrip>(grips.length);

  const solve = (idxs: number[]) => {
    if (idxs.length === 0) return;
    const window = sharedWindow(idxs.map((i) => grips[i]));
    if (window) {
      for (const i of idxs) out[i] = drawIn(grips[i], window);
      return;
    }
    // Isolate the grip whose removal tightens the rest the most.
    let outlier = idxs[0];
    let tightest = Infinity;
    for (const i of idxs) {
      const spread = coreSpread(idxs.filter((j) => j !== i).map((j) => grips[j]));
      if (spread < tightest) {
        tightest = spread;
        outlier = i;
      }
    }
    // A lone grip spans at most three frets, so it always has a window of its own.
    out[outlier] = drawIn(grips[outlier], sharedWindow([grips[outlier]])!);
    solve(idxs.filter((i) => i !== outlier));
  };

  solve(grips.map((_, i) => i));
  return out;
}

/** Step the global neck position, clamped to the key's CAGED ladder. */
export function stepPosition(
  positionIndex: number,
  delta: 1 | -1,
  keyPc: number,
  quality: KeyQuality,
): number {
  return clamp(positionIndex + delta, 0, positionCount(keyPc, quality) - 1);
}

/**
 * Where a new progression starts: the first practical (barre) position, skipping the
 * open-position rung when the key has one, so chords default to shapes rather than open
 * voicings. The player can step down to the open position.
 */
export function defaultPosition(keyPc: number, quality: KeyQuality): number {
  const targets = cagedTargets(keyPc, quality);
  return targets[0] === 0 ? Math.min(1, targets.length - 1) : 0;
}
