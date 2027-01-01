import { describe, expect, it } from 'vitest';
import {
  BOARD_FRETS,
  boxWindow,
  diagonalArrow,
  diagonalExtension,
  landmarkBox,
  pentatonicBoard,
} from './fretboard';
import type { BoardTone } from './fretboard';
import { MAJOR_KEYS } from './keys';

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
    const board = pentatonicBoard('C');
    expect(board.every((t) => [9, 0, 2, 4, 7].includes(t.pitchClass))).toBe(true);
    expect(board.every((t) => t.fret >= 0 && t.fret <= BOARD_FRETS)).toBe(true);
    expect(board.every((t) => t.string >= 1 && t.string <= 6)).toBe(true);
  });

  it('marks the A on the low E string at fret 5 as the minor root of C / Am', () => {
    const tone = toneAt(pentatonicBoard('C'), 6, 5);
    expect(tone).toMatchObject({ pitchClass: 9, degree: '6', root: 'minor' });
  });

  it('labels degrees from the major key and marks both roots', () => {
    const board = pentatonicBoard('C');
    expect(toneAt(board, 6, 8)).toMatchObject({ pitchClass: 0, degree: '1', root: 'major' });
    expect(toneAt(board, 1, 5)).toMatchObject({ pitchClass: 9, degree: '6', root: 'minor' });
    expect(toneAt(board, 6, 3)).toMatchObject({ pitchClass: 7, degree: '5', root: null });
  });

  it('emits every A as a minor root for C / Am — eight across frets 0–15', () => {
    const roots = pentatonicBoard('C').filter((t) => t.root === 'minor');
    expect(roots.every((t) => t.pitchClass === 9)).toBe(true);
    expect(fretMap(roots)).toBe('6:5 5:0,12 4:7 3:2,14 2:10 1:5');
  });
});

describe('boxWindow', () => {
  it('puts C / Am shape 1 at frets 5–8 and shape 4 at frets 12–15', () => {
    expect(boxWindow('C', 1)).toEqual([5, 8]);
    expect(boxWindow('C', 4)).toEqual([12, 15]);
  });

  it('takes the 12th-fret octave rather than an open-string shape 1 at the nut', () => {
    // G / Em shape 1 would sit at frets 0–3; play the fretted octave instead.
    expect(boxWindow('G', 1)).toEqual([12, 15]);
  });
});

describe('landmarkBox', () => {
  it('is the scale tones inside the shape-1 window', () => {
    const box = landmarkBox('C', 1);
    expect(box.every((t) => t.fret >= 5 && t.fret <= 8)).toBe(true);
    expect(fretMap(box)).toBe('6:5,8 5:5,7 4:5,7 3:5,7 2:5,8 1:5,8');
  });

  it('marks the major and minor roots that fall in shape 1', () => {
    const box = landmarkBox('C', 1);
    expect(fretMap(box.filter((t) => t.root === 'major'))).toBe('6:8 3:5 1:8');
    expect(fretMap(box.filter((t) => t.root === 'minor'))).toBe('6:5 4:7 1:5');
  });

  it('covers shape 4 at the top of the neck', () => {
    const box = landmarkBox('C', 4);
    expect(box.every((t) => t.fret >= 12 && t.fret <= 15)).toBe(true);
    expect(fretMap(box)).toBe('6:12,15 5:12,15 4:12,14 3:12,14 2:13,15 1:12,15');
  });
});

describe('diagonalExtension', () => {
  it('box 1 — the 6·4·2-root shape running through shape 1', () => {
    expect(fretMap(diagonalExtension('C', 1))).toBe(
      '6:3,5 5:3,5,7 4:5,7 3:5,7,9 2:8,10 1:8,10,12',
    );
  });

  it('box 4 — the 5·3·1-root shape climbing through shape 4, clipped to the board', () => {
    expect(fretMap(diagonalExtension('C', 4))).toBe(
      '6:8,10,12 5:10,12 4:10,12,14 3:12,14 2:13,15 1:15',
    );
  });

  it('lands the box-1 roots on strings 6·4·2 and the box-4 roots on strings 5·3·1', () => {
    const minorRoots = (shape: 1 | 4) =>
      diagonalExtension('C', shape).filter((t) => t.root === 'minor');
    expect(fretMap(minorRoots(1))).toBe('6:5 4:7 2:10');
    expect(fretMap(minorRoots(4))).toBe('5:12 3:14');
  });

  it('only uses scale tones', () => {
    for (const shape of [1, 4] as const) {
      const run = diagonalExtension('C', shape);
      expect(run.every((t) => [9, 0, 2, 4, 7].includes(t.pitchClass))).toBe(true);
    }
  });

  it('overlaps its landmark box where the extension meets it', () => {
    const box1 = landmarkBox('C', 1).map((t) => `${t.string}:${t.fret}`);
    const box4 = landmarkBox('C', 4).map((t) => `${t.string}:${t.fret}`);
    const ext1 = diagonalExtension('C', 1).map((t) => `${t.string}:${t.fret}`);
    const ext4 = diagonalExtension('C', 4).map((t) => `${t.string}:${t.fret}`);
    expect(ext1.some((cell) => box1.includes(cell))).toBe(true);
    expect(ext4.some((cell) => box4.includes(cell))).toBe(true);
  });

  it('marks the C tones of a C / Am extension as its major roots', () => {
    for (const shape of [1, 4] as const) {
      const roots = diagonalExtension('C', shape).filter((t) => t.root === 'major');
      expect(roots.length).toBeGreaterThan(0);
      expect(roots.every((t) => t.pitchClass === 0)).toBe(true);
    }
  });

  it('stays within the board for every selectable key', () => {
    for (const key of ['C', 'G', 'D', 'A', 'E', 'B', 'F']) {
      for (const shape of [1, 4] as const) {
        const run = diagonalExtension(key, shape);
        expect(run.every((t) => t.fret >= 0 && t.fret <= BOARD_FRETS)).toBe(true);
      }
    }
  });

  it('follows its area down the neck, clipped at the nut end', () => {
    // F#'s shape 4 is shaded at frets 6-9, so its run sits there too.
    expect(fretMap(diagonalExtension('F#', 4))).toBe(
      '6:2,4,6 5:4,6 4:4,6,8 3:6,8 2:7,9,11 1:9,11',
    );
  });

  it('follows its area up the neck, clipped at the top', () => {
    // G's shape 1 is shaded at frets 12-15 rather than at the nut.
    expect(fretMap(diagonalExtension('G', 1))).toBe('6:10,12 5:10,12,14 4:12,14 3:12,14 2:15 1:15');
  });

  it('keeps most of the shape on the neck for every selectable key', () => {
    // The full shape is 15 tones; clipping at either end of the neck still leaves 11.
    for (const key of ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']) {
      for (const shape of [1, 4] as const) {
        expect(diagonalExtension(key, shape).length).toBeGreaterThanOrEqual(11);
      }
    }
  });

  it('shares its shaded area\'s octave', () => {
    expect(fretMap(diagonalExtension('C', 1))).toBe(
      '6:3,5 5:3,5,7 4:5,7 3:5,7,9 2:8,10 1:8,10,12',
    );
    expect(fretMap(diagonalExtension('D', 4))).toBe('6:2 5:2 4:2,4 3:2,4 2:3,5,7 1:5,7');
  });
});

describe('diagonalArrow', () => {
  it('runs from the lowest note on the low E to the highest on the high E', () => {
    expect(diagonalArrow('C', 1)).toEqual({
      from: { string: 6, fret: 3 },
      to: { string: 1, fret: 12 },
    });
    expect(diagonalArrow('C', 4)).toEqual({
      from: { string: 6, fret: 8 },
      to: { string: 1, fret: 15 },
    });
    expect(diagonalArrow('G', 1)).toEqual({
      from: { string: 6, fret: 10 },
      to: { string: 1, fret: 15 },
    });
    expect(diagonalArrow('D', 4)).toEqual({
      from: { string: 6, fret: 2 },
      to: { string: 1, fret: 7 },
    });
  });

  it.each(MAJOR_KEYS)('%s: areas fit the neck and arrows cross their own area', (key) => {
    for (const shape of [1, 4] as const) {
      const [lo, hi] = boxWindow(key, shape);
      expect(lo).toBeGreaterThanOrEqual(1);
      expect(hi).toBeLessThanOrEqual(BOARD_FRETS);
      const { from, to } = diagonalArrow(key, shape);
      const frets = [6, 5, 4, 3, 2, 1].map(
        (s) => from.fret + ((6 - s) / 5) * (to.fret - from.fret),
      );
      expect(frets.some((f) => f >= lo && f <= hi)).toBe(true);
    }
  });
});
