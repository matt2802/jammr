import { describe, expect, it } from 'vitest';
import {
  CAGED_ORDER,
  cagedTargets,
  defaultPosition,
  gripsForProgression,
  practicalRank,
  shapesForRoot,
  solveStrip,
  stepPosition,
} from './caged';
import type { CagedShape, Grip } from './caged';
import { pitchClass } from './notes';
import type { DiatonicTriad, KeyQuality } from './types';

/** Open-string pitch classes of standard tuning, indexed by string number (1 = high E). */
const OPEN_PC = ['E', 'B', 'G', 'D', 'A', 'E'].map(pitchClass);
const DEGREE_SEMITONES: Record<string, number> = { '1': 0, '3': 4, b3: 3, '5': 7 };
const NECK_FRETS = 15;

/** Compact `s6 s5 s4 s3 s2 s1` fret string, `x` for a string the positions do not use. */
function fretString(positions: readonly { string: number; fret: number }[]): string {
  const byString = new Map(positions.map((p) => [p.string, p.fret]));
  return [6, 5, 4, 3, 2, 1]
    .map((s) => (byString.has(s) ? String(byString.get(s)) : 'x'))
    .join(' ');
}

/** The lowest placement of a given shape for a root. */
function lowestShape(rootPc: number, quality: 'major' | 'minor', shape: string): Grip {
  const grip = shapesForRoot(rootPc, quality).find((g) => g.shape === shape);
  if (!grip) throw new Error(`no ${shape}-shape for root ${rootPc} ${quality}`);
  return grip;
}

/** The grip chosen for each chord of a progression — the strip's shape set. */
function gripSet(
  progression: readonly DiatonicTriad[],
  keyPc: number,
  quality: KeyQuality,
  positionIndex: number,
  overrides: Record<number, number> = {},
): Grip[] {
  return gripsForProgression(progression, keyPc, quality, positionIndex, overrides).map(
    (c) => c.grip,
  );
}

const I_V_vi_IV: DiatonicTriad[] = [
  { root: 'C', quality: 'major', number: 1 },
  { root: 'G', quality: 'major', number: 5 },
  { root: 'A', quality: 'minor', number: 6 },
  { root: 'F', quality: 'major', number: 4 },
];

describe('shapesForRoot — ground-truth major grips', () => {
  const cases: Record<string, [note: string, shape: string, frets: string]> = {
    'E-shape of E is the open E chord': ['E', 'E', '0 2 2 1 0 0'],
    'A-shape of C is the 3rd-fret barre': ['C', 'A', 'x 3 5 5 5 3'],
    'D-shape of D is the open D chord': ['D', 'D', 'x x 0 2 3 2'],
  };

  for (const [name, [note, shape, frets]] of Object.entries(cases)) {
    it(name, () => {
      expect(fretString(lowestShape(pitchClass(note), 'major', shape).positions)).toBe(frets);
    });
  }
});

describe('shapesForRoot — ground-truth minor grips', () => {
  const cases: Record<string, [note: string, shape: string, frets: string]> = {
    'E-shape of Em is the open Em chord': ['E', 'E', '0 2 2 0 0 0'],
    'A-shape of Am is the open Am chord': ['A', 'A', 'x 0 2 2 1 0'],
    'D-shape of Dm is the open Dm chord': ['D', 'D', 'x x 0 2 3 1'],
  };

  for (const [name, [note, shape, frets]] of Object.entries(cases)) {
    it(name, () => {
      expect(fretString(lowestShape(pitchClass(note), 'minor', shape).positions)).toBe(frets);
    });
  }
});

describe('shape cores are compact triads on adjacent strings', () => {
  it('A-shape core is strings 4-3-2, its bass root and high 5th are extensions', () => {
    const a = shapesForRoot(pitchClass('C'), 'major').find((g) => g.shape === 'A')!;
    expect(fretString(a.positions)).toBe('x 3 5 5 5 3');
    expect(fretString(a.core)).toBe('x x 5 5 5 x'); // strings 5 and 1 dropped, no gap
    expect(a.optional.map((p) => p.string).sort()).toEqual([1, 5]);
  });

  it('D-shape core is strings 3-2-1, its bass root is an extension', () => {
    const d = shapesForRoot(pitchClass('D'), 'major').find((g) => g.shape === 'D')!;
    expect(fretString(d.positions)).toBe('x x 0 2 3 2');
    expect(fretString(d.core)).toBe('x x x 2 3 2'); // string 4 dropped, no gap
    expect(d.optional.map((p) => p.string)).toEqual([4]);
  });

  it('E-shape is played whole — no extensions', () => {
    const e = shapesForRoot(pitchClass('C'), 'major').find((g) => g.shape === 'E')!;
    expect(e.optional).toHaveLength(0);
    expect(e.core).toHaveLength(6);
  });

  it('every core spans at most two frets and uses three adjacent strings', () => {
    for (const quality of ['major', 'minor'] as const) {
      for (let rootPc = 0; rootPc < 12; rootPc++) {
        for (const g of shapesForRoot(rootPc, quality)) {
          if (g.shape === 'E') continue;
          const strings = g.core.map((p) => p.string).sort((a, b) => a - b);
          expect(strings.length).toBe(3);
          expect(strings[2] - strings[0]).toBe(2); // contiguous, no gap
        }
      }
    }
  });
});

describe('solveStrip — trailing tones', () => {
  it('drops a grip’s extensions to keep it in the shared window', () => {
    // I–IV–V in C up the neck: the IV chord’s A-shape extensions would stick out.
    const prog: DiatonicTriad[] = [
      { root: 'C', quality: 'major', number: 1 },
      { root: 'F', quality: 'major', number: 4 },
      { root: 'G', quality: 'major', number: 5 },
    ];
    const grips = gripSet(prog, pitchClass('C'), 'major', 3);
    const drawn = solveStrip(grips);
    const windows = drawn.map((d) => d.window[0]);
    expect(new Set(windows).size).toBe(1); // one shared window

    const iv = drawn[1]; // the A-shape that had to shed its extensions
    expect(iv.positions).toEqual(grips[1].core);
    // its mandatory tones are all inside the window
    for (const p of iv.positions) {
      expect(p.fret).toBeGreaterThan(iv.window[0]);
      expect(p.fret).toBeLessThanOrEqual(iv.window[1]);
    }
  });

  it('keeps a grip’s extensions when they fit the shared window', () => {
    const prog: DiatonicTriad[] = [
      { root: 'A', quality: 'major', number: 1 },
      { root: 'D', quality: 'major', number: 4 },
      { root: 'E', quality: 'major', number: 5 },
    ];
    const grips = gripSet(prog, pitchClass('A'), 'major', 3);
    const drawn = solveStrip(grips);
    const dShape = grips.findIndex((g) => g.shape === 'D');
    expect(drawn[dShape].positions).toHaveLength(grips[dShape].positions.length); // nothing dropped
    for (const p of grips[dShape].positions) expect(drawn[dShape].positions).toContainEqual(p);
  });

  it('always shows every mandatory tone, wherever a grip lands', () => {
    for (const idx of [0, 1, 2, 3]) {
      const grips = gripSet(I_V_vi_IV, pitchClass('C'), 'major', idx);
      solveStrip(grips).forEach((d, i) => {
        for (const core of grips[i].core) {
          expect(d.positions).toContainEqual(core);
        }
      });
    }
  });
});

describe('shapesForRoot — every tone is the chord tone its degree claims', () => {
  for (const quality of ['major', 'minor'] as const) {
    for (let rootPc = 0; rootPc < 12; rootPc++) {
      it(`holds for ${quality} root pc ${rootPc}`, () => {
        for (const grip of shapesForRoot(rootPc, quality)) {
          for (const pos of grip.positions) {
            const soundingPc = (OPEN_PC[pos.string - 1] + pos.fret) % 12;
            const expectedPc = (rootPc + DEGREE_SEMITONES[pos.degree]) % 12;
            expect(soundingPc).toBe(expectedPc);
          }
        }
      });
    }
  }
});

describe('shapesForRoot — placement invariants', () => {
  it('keeps every grip on the neck and sorts by baseFret', () => {
    for (const quality of ['major', 'minor'] as const) {
      for (let rootPc = 0; rootPc < 12; rootPc++) {
        const grips = shapesForRoot(rootPc, quality);
        expect(grips.length).toBeGreaterThan(0);
        const baseFrets = grips.map((g) => g.baseFret);
        expect([...baseFrets].sort((a, b) => a - b)).toEqual(baseFrets);
        for (const grip of grips) {
          for (const pos of grip.positions) {
            expect(pos.fret).toBeGreaterThanOrEqual(0);
            expect(pos.fret).toBeLessThanOrEqual(NECK_FRETS);
          }
        }
      }
    }
  });

  it('offers at most two neck placements of any one shape', () => {
    for (const note of ['C', 'E', 'A', 'G']) {
      for (const shape of CAGED_ORDER) {
        const count = shapesForRoot(pitchClass(note), 'major').filter(
          (g) => g.shape === shape,
        ).length;
        expect(count).toBeLessThanOrEqual(2);
      }
    }
  });

});

describe('practicalRank', () => {
  it('ranks the shapes E < A < D', () => {
    const ranks = (['E', 'A', 'D'] as CagedShape[]).map(practicalRank);
    expect([...ranks].sort((a, b) => a - b)).toEqual(ranks);
    expect(new Set(ranks).size).toBe(3);
  });
});

describe('cagedTargets', () => {
  it('lists the A major positions as A, E, D, A-octave (frets 0, 5, 7, 12)', () => {
    expect(cagedTargets(pitchClass('A'), 'major')).toEqual([0, 5, 7, 12]);
  });

  it('lists C major positions — open C, then the barre positions up the neck', () => {
    expect(cagedTargets(pitchClass('C'), 'major')).toEqual([0, 3, 8, 10]);
  });

  it('has no open rung for a key with no open chord (F major)', () => {
    expect(cagedTargets(pitchClass('F'), 'major')).toEqual([1, 3, 8, 13]);
  });

  it('lists A minor positions from the same E/A/D pool', () => {
    expect(cagedTargets(pitchClass('A'), 'minor')).toEqual([0, 5, 7, 12]);
  });
});

describe('gripsForProgression', () => {
  it('picks one grip per chord, clustered near the neck position', () => {
    const grips = gripSet(I_V_vi_IV, pitchClass('C'), 'major', 0);
    expect(grips).toHaveLength(4);
    const baseFrets = grips.map((g) => g.baseFret);
    expect(Math.max(...baseFrets) - Math.min(...baseFrets)).toBeLessThanOrEqual(2);
  });

  it('moves the whole set up the neck as the position index rises', () => {
    const means = [0, 1, 2, 3].map((idx) => {
      const grips = gripSet(I_V_vi_IV, pitchClass('C'), 'major', idx);
      return grips.reduce((sum, g) => sum + g.baseFret, 0) / grips.length;
    });
    for (let i = 1; i < means.length; i++) {
      expect(means[i]).toBeGreaterThanOrEqual(means[i - 1]);
    }
  });

  it('applies a per-chord override to that chord alone', () => {
    const base = gripSet(I_V_vi_IV, pitchClass('C'), 'major', 2);
    const nudged = gripSet(I_V_vi_IV, pitchClass('C'), 'major', 2, { 1: -1 });
    expect(nudged[0]).toEqual(base[0]);
    expect(nudged[2]).toEqual(base[2]);
    expect(nudged[3]).toEqual(base[3]);
    expect(nudged[1]).not.toEqual(base[1]);
  });

  it('clamps an out-of-range override to the highest placement', () => {
    const grips = gripSet(I_V_vi_IV, pitchClass('C'), 'major', 0, { 0: 99 });
    const allForC = shapesForRoot(pitchClass('C'), 'major');
    expect(grips[0].baseFret).toBe(allForC[allForC.length - 1].baseFret);
  });
});

describe('solveStrip', () => {
  it('gives every grip a fixed 5-fret window with its shown tones inside it', () => {
    for (const idx of [0, 1, 2, 3]) {
      const grips = gripSet(I_V_vi_IV, pitchClass('C'), 'major', idx);
      for (const drawn of solveStrip(grips)) {
        const [start, end] = drawn.window;
        expect(end - start).toBe(5);
        for (const pos of drawn.positions) {
          if (pos.fret === 0) {
            expect(start).toBe(0); // open strings only render when the nut is shown
          } else {
            expect(pos.fret).toBeGreaterThan(start); // never on the left wire / in the gutter
            expect(pos.fret).toBeLessThanOrEqual(end);
          }
        }
      }
    }
  });

  it('frames a set that uses open strings from the nut', () => {
    const aMajor: DiatonicTriad[] = [
      { root: 'A', quality: 'major', number: 1 },
      { root: 'D', quality: 'major', number: 4 },
    ];
    const grips = gripSet(aMajor, pitchClass('A'), 'major', 0);
    expect(grips.some((g) => g.positions.some((p) => p.fret === 0))).toBe(true);
    for (const drawn of solveStrip(grips)) expect(drawn.window[0]).toBe(0);
  });

  it('shares one window whenever every mandatory triad fits within five frets', () => {
    for (const idx of [0, 1, 2, 3]) {
      const grips = gripSet(I_V_vi_IV, pitchClass('C'), 'major', idx);
      const starts = new Set(solveStrip(grips).map((d) => d.window[0]));
      expect(starts.size).toBe(1);
    }
  });

  it('isolates the most outlying grip when the mandatory tones spread too far', () => {
    // Force one chord low and one high with per-chord overrides.
    const grips = gripSet(I_V_vi_IV, pitchClass('C'), 'major', 1, { 0: -1, 2: 1 });
    const drawn = solveStrip(grips);
    const starts = drawn.map((d) => d.window[0]);
    expect(new Set(starts).size).toBeGreaterThan(1); // not everything shares a window
    // still, every mandatory tone is drawn inside its grip's own window
    drawn.forEach((d, i) => {
      for (const core of grips[i].core) {
        if (core.fret === 0) expect(d.window[0]).toBe(0);
        else {
          expect(core.fret).toBeGreaterThan(d.window[0]);
          expect(core.fret).toBeLessThanOrEqual(d.window[1]);
        }
      }
    });
  });
});

describe('stepPosition', () => {
  it('clamps at the ends of the CAGED ladder and steps in between', () => {
    const cPc = pitchClass('C'); // C major ladder is [0, 3, 8, 10] — four positions
    expect(stepPosition(0, -1, cPc, 'major')).toBe(0);
    expect(stepPosition(0, 1, cPc, 'major')).toBe(1);
    expect(stepPosition(3, 1, cPc, 'major')).toBe(3);
    expect(stepPosition(3, -1, cPc, 'major')).toBe(2);
  });
});

describe('defaultPosition', () => {
  it('starts at the first barre position when the key has an open chord', () => {
    expect(defaultPosition(pitchClass('C'), 'major')).toBe(1); // skip open C
    expect(defaultPosition(pitchClass('A'), 'major')).toBe(1); // skip open A
  });

  it('starts at the lowest position when the key has no open chord', () => {
    expect(defaultPosition(pitchClass('F'), 'major')).toBe(0);
  });
});
