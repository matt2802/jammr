import { describe, expect, it } from 'vitest';
import {
  fretLineX,
  inlayFrets,
  noteX,
  stringExtentX,
  stringY,
  viewBox,
  wedgePath,
} from './geometry';

describe('stringY', () => {
  it('places string 1 (high E) above string 6 (low E)', () => {
    expect(stringY(1)).toBeLessThan(stringY(6));
  });

  it('spaces strings evenly', () => {
    expect(stringY(2) - stringY(1)).toBe(stringY(6) - stringY(5));
  });
});

describe('fretLineX', () => {
  it('spaces frets evenly within a window', () => {
    const window: [number, number] = [0, 5];
    const spacingA = fretLineX(2, window) - fretLineX(1, window);
    const spacingB = fretLineX(4, window) - fretLineX(3, window);
    expect(spacingA).toBeGreaterThan(0);
    expect(spacingA).toBe(spacingB);
  });

  it('places the window start fret at the same x regardless of window', () => {
    expect(fretLineX(0, [0, 5])).toBe(fretLineX(5, [5, 9]));
  });

  it('uses the same fret spacing regardless of window', () => {
    const stepAt0 = fretLineX(1, [0, 5]) - fretLineX(0, [0, 5]);
    const stepAt5 = fretLineX(6, [5, 9]) - fretLineX(5, [5, 9]);
    expect(stepAt0).toBe(stepAt5);
  });
});

describe('noteX', () => {
  it('places an open note (fret 0) to the left of the nut', () => {
    const window: [number, number] = [0, 5];
    expect(noteX(0, window)).toBeLessThan(fretLineX(0, window));
  });

  it('places a fretted note midway between its two fret wires', () => {
    const window: [number, number] = [0, 5];
    const expected = (fretLineX(2, window) + fretLineX(3, window)) / 2;
    expect(noteX(3, window)).toBe(expected);
  });

  it('places a fretted note consistently across different fret windows', () => {
    const expected = (fretLineX(6, [5, 9]) + fretLineX(7, [5, 9])) / 2;
    expect(noteX(7, [5, 9])).toBe(expected);
  });
});

describe('inlayFrets', () => {
  it('returns single markers within the window, excluding out-of-window frets', () => {
    const markers = inlayFrets([0, 5]);
    expect(markers).toEqual([
      { fret: 3, dots: 1 },
      { fret: 5, dots: 1 },
    ]);
  });

  it('returns a double marker at fret 12', () => {
    const markers = inlayFrets([10, 14]);
    expect(markers).toEqual([{ fret: 12, dots: 2 }]);
  });

  it('returns no markers when the window has none', () => {
    expect(inlayFrets([13, 14])).toEqual([]);
  });
});

describe('stringExtentX', () => {
  it('starts at the same x an open note would use', () => {
    const window: [number, number] = [0, 5];
    expect(stringExtentX(window)[0]).toBe(noteX(0, window));
  });

  it('shifts by the fret spacing between windows, not just for window[0] = 0', () => {
    const windowA: [number, number] = [0, 5];
    const windowB: [number, number] = [5, 10];
    const fretShift = fretLineX(5, windowB) - fretLineX(0, windowA);
    expect(stringExtentX(windowB)[0] - stringExtentX(windowA)[0]).toBe(fretShift);
  });

  it('extends past the last fret wire', () => {
    const window: [number, number] = [0, 5];
    expect(stringExtentX(window)[1]).toBeGreaterThan(fretLineX(5, window));
  });
});

describe('wedgePath', () => {
  /** The two rim points of a `wedgePath`: the `L x y` corner and the arc's end `x y`. */
  function rimPoints(d: string): [[number, number], [number, number]] {
    const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
    // M cx cy L x0 y0 A r r 0 flag 1 x1 y1 Z
    return [
      [n[2], n[3]],
      [n[n.length - 2], n[n.length - 1]],
    ];
  }
  const dist = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  it('is a filled sector: move to the centre, line to the rim, arc, close', () => {
    const d = wedgePath(100, 100, 10, 0, 2);
    expect(d.startsWith('M 100 100 L ')).toBe(true);
    expect(d).toContain(' A 10 10 0 ');
    expect(d.trimEnd().endsWith('Z')).toBe(true);
  });

  it('puts both rim points on the circle of the given radius', () => {
    const [p0, p1] = rimPoints(wedgePath(0, 0, 10, 1, 3));
    expect(dist(p0, [0, 0])).toBeCloseTo(10);
    expect(dist(p1, [0, 0])).toBeCloseTo(10);
  });

  it('tiles the circle: each slice ends where the next begins', () => {
    const count = 4;
    for (let i = 0; i < count; i++) {
      const end = rimPoints(wedgePath(0, 0, 10, i, count))[1];
      const nextStart = rimPoints(wedgePath(0, 0, 10, (i + 1) % count, count))[0];
      expect(dist(end, nextStart)).toBeCloseTo(0);
    }
  });
});

describe('viewBox', () => {
  it('grows wider for a wider fret window', () => {
    expect(viewBox([0, 5]).width).toBeLessThan(viewBox([0, 9]).width);
  });

  it('keeps a constant height regardless of fret window (fixed 6 strings)', () => {
    expect(viewBox([0, 5]).height).toBe(viewBox([5, 9]).height);
  });
});
