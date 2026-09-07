import { describe, expect, it } from 'vitest';
import {
  BOARD_FRETS,
  boxWindow,
  diagonalExtension,
  landmarkBox,
  pentatonicBoard,
} from './fretboard';
import type { BoardTone } from './fretboard';

/** The tone on `string` at `fret`, or undefined. */
function toneAt(tones: BoardTone[], string: number, fret: number): BoardTone | undefined {
  return tones.find((t) => t.string === string && t.fret === fret);
}

/** Compact `6:5,8 5:7,10 …` map of the frets used on each string, high strings last. */
function fretMap(tones: BoardTone[]): string {
  return [6, 5, 4, 3, 2, 1]
    .map((s) => {
      const frets = tones
        .filter((t) => t.string === s)
        .map((t) => t.fret)
        .sort((a, b) => a - b);
      return frets.length ? `${s}:${frets.join(',')}` : null;
    })
    .filter(Boolean)
    .join(' ');
}

describe('pentatonicBoard', () => {
  it('places only scale pitch classes, across the whole neck', () => {
    const board = pentatonicBoard('A', 'minor');
    expect(board.every((t) => [9, 0, 2, 4, 7].includes(t.pitchClass))).toBe(true);
    expect(board.every((t) => t.fret >= 0 && t.fret <= BOARD_FRETS)).toBe(true);
    expect(board.every((t) => t.string >= 1 && t.string <= 6)).toBe(true);
  });

  it('marks the A on the low E string at fret 5 as the A-minor root', () => {
    const tone = toneAt(pentatonicBoard('A', 'minor'), 6, 5);
    expect(tone).toMatchObject({ pitchClass: 9, degree: '1', isRoot: true });
  });

  it('labels degrees from the key — C major fret 5 high E is the 6th, not the root', () => {
    const board = pentatonicBoard('C', 'major');
    expect(toneAt(board, 6, 8)).toMatchObject({ pitchClass: 0, degree: '1', isRoot: true });
    expect(toneAt(board, 1, 5)).toMatchObject({ pitchClass: 9, degree: '6', isRoot: false });
  });

  it('shares its pitch classes between a major key and its relative minor', () => {
    const major = pentatonicBoard('C', 'major').map((t) => `${t.string}:${t.fret}`);
    const minor = pentatonicBoard('A', 'minor').map((t) => `${t.string}:${t.fret}`);
    expect(new Set(major)).toEqual(new Set(minor));
  });

  it('emits every A as a root for A minor — eight across frets 0–15', () => {
    const roots = pentatonicBoard('A', 'minor').filter((t) => t.isRoot);
    expect(roots.every((t) => t.pitchClass === 9)).toBe(true);
    expect(fretMap(roots)).toBe('6:5 5:0,12 4:7 3:2,14 2:10 1:5');
  });
});

describe('boxWindow', () => {
  it('puts A-minor shape 1 at frets 5–8 and shape 4 at frets 12–15', () => {
    expect(boxWindow('A', 'minor', 1)).toEqual([5, 8]);
    expect(boxWindow('A', 'minor', 4)).toEqual([12, 15]);
  });

  it('anchors a major key on its relative minor — C major shape 1 is also 5–8', () => {
    expect(boxWindow('C', 'major', 1)).toEqual([5, 8]);
    expect(boxWindow('C', 'major', 4)).toEqual([12, 15]);
  });

  it('takes the 12th-fret octave rather than an open-string shape 1 at the nut', () => {
    // G major / E minor shape 1 would sit at frets 0–3; play the fretted octave instead.
    expect(boxWindow('G', 'major', 1)).toEqual([12, 15]);
    expect(boxWindow('E', 'minor', 1)).toEqual([12, 15]);
  });
});

describe('landmarkBox', () => {
  it('is the scale tones inside the shape-1 window', () => {
    const box = landmarkBox('A', 'minor', 1);
    expect(box.every((t) => t.fret >= 5 && t.fret <= 8)).toBe(true);
    expect(fretMap(box)).toBe('6:5,8 5:5,7 4:5,7 3:5,7 2:5,8 1:5,8');
  });

  it('emphasises the A-minor roots that fall in shape 1', () => {
    const roots = landmarkBox('A', 'minor', 1).filter((t) => t.isRoot);
    expect(fretMap(roots)).toBe('6:5 4:7 1:5');
  });

  it('keeps the same frets but different roots for the relative major', () => {
    const minorFrets = fretMap(landmarkBox('A', 'minor', 1));
    const majorFrets = fretMap(landmarkBox('C', 'major', 1));
    expect(majorFrets).toBe(minorFrets);
    const roots = landmarkBox('C', 'major', 1).filter((t) => t.isRoot);
    expect(roots.every((t) => t.pitchClass === 0)).toBe(true);
    expect(fretMap(roots)).toBe('6:8 3:5 1:8');
  });

  it('covers shape 4 at the top of the neck', () => {
    const box = landmarkBox('A', 'minor', 4);
    expect(box.every((t) => t.fret >= 12 && t.fret <= 15)).toBe(true);
    expect(fretMap(box)).toBe('6:12,15 5:12,15 4:12,14 3:12,14 2:13,15 1:12,15');
  });
});

describe('diagonalExtension', () => {
  it('box 1 — the 6·4·2-root shape running from the nut through shape 1', () => {
    expect(fretMap(diagonalExtension('A', 'minor', 1))).toBe(
      '6:3,5 5:3,5,7 4:5,7 3:5,7,9 2:8,10 1:8,10,12',
    );
  });

  it('box 4 — the 5·3·1-root shape climbing through shape 4, clipped to the board', () => {
    expect(fretMap(diagonalExtension('A', 'minor', 4))).toBe(
      '6:8,10,12 5:10,12 4:10,12,14 3:12,14 2:13,15 1:15',
    );
  });

  it('lands the box-1 roots on strings 6·4·2 and the box-4 roots on strings 5·3·1', () => {
    expect(fretMap(diagonalExtension('A', 'minor', 1).filter((t) => t.isRoot))).toBe('6:5 4:7 2:10');
    expect(fretMap(diagonalExtension('A', 'minor', 4).filter((t) => t.isRoot))).toBe('5:12 3:14');
  });

  it('only uses scale tones', () => {
    for (const shape of [1, 4] as const) {
      const run = diagonalExtension('A', 'minor', shape);
      expect(run.every((t) => [9, 0, 2, 4, 7].includes(t.pitchClass))).toBe(true);
    }
  });

  it('overlaps its landmark box where the extension meets it', () => {
    const box1 = landmarkBox('A', 'minor', 1).map((t) => `${t.string}:${t.fret}`);
    const box4 = landmarkBox('A', 'minor', 4).map((t) => `${t.string}:${t.fret}`);
    const ext1 = diagonalExtension('A', 'minor', 1).map((t) => `${t.string}:${t.fret}`);
    const ext4 = diagonalExtension('A', 'minor', 4).map((t) => `${t.string}:${t.fret}`);
    expect(ext1.some((cell) => box1.includes(cell))).toBe(true);
    expect(ext4.some((cell) => box4.includes(cell))).toBe(true);
  });

  it('keeps the same frets but relabels the roots for the relative major', () => {
    for (const shape of [1, 4] as const) {
      expect(fretMap(diagonalExtension('C', 'major', shape))).toBe(
        fretMap(diagonalExtension('A', 'minor', shape)),
      );
      const roots = diagonalExtension('C', 'major', shape).filter((t) => t.isRoot);
      expect(roots.every((t) => t.pitchClass === 0)).toBe(true);
    }
  });

  it('stays within the board for every selectable key', () => {
    for (const key of ['C', 'G', 'D', 'A', 'E', 'B', 'F']) {
      for (const shape of [1, 4] as const) {
        const run = diagonalExtension(key, 'major', shape);
        expect(run.every((t) => t.fret >= 0 && t.fret <= BOARD_FRETS)).toBe(true);
      }
    }
  });

  it('drops to the lower octave when the natural placement runs off the top', () => {
    // F#'s box-4 shape starts at fret 14 and all but one tone spills past fret 15 —
    // so the whole shape shifts down an octave to the copy that fits the neck.
    expect(fretMap(diagonalExtension('F#', 'major', 4))).toBe(
      '6:2,4,6 5:4,6 4:4,6,8 3:6,8 2:7,9,11 1:9,11',
    );
  });

  it('shifts up an octave rather than lean on open strings', () => {
    // G major's box 1 sits at the nut, so its natural placement plays four open strings.
    // A diagonal is a moveable shape — take the fretted octave up the neck instead.
    const run = diagonalExtension('G', 'major', 1);
    expect(run.every((t) => t.fret > 0)).toBe(true);
    expect(fretMap(run)).toBe('6:10,12 5:10,12,14 4:12,14 3:12,14 2:15 1:15');
  });

  it('keeps most of the shape on the neck for every selectable key', () => {
    // The full shape is 15 tones; the worst-placed key (its natural octave half off one
    // end, the other octave half off the other) still keeps 11 once we pick the better
    // octave — never the near-empty sliver the un-fitted shape used to leave.
    for (const key of ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']) {
      for (const quality of ['major', 'minor'] as const) {
        for (const shape of [1, 4] as const) {
          expect(diagonalExtension(key, quality, shape).length).toBeGreaterThanOrEqual(11);
        }
      }
    }
  });
});
