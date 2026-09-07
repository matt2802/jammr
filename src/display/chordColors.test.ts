import { describe, expect, it } from 'vitest';
import { CHORD_COLORS, chordColor } from './chordColors';

describe('CHORD_COLORS', () => {
  it('is eight distinct hex colours', () => {
    expect(CHORD_COLORS).toHaveLength(8);
    expect(new Set(CHORD_COLORS).size).toBe(8);
    for (const color of CHORD_COLORS) {
      expect(color).toMatch(/^#[0-9a-f]{6}$/);
    }
  });
});

describe('chordColor', () => {
  it('assigns a colour by slot and wraps past the end of the palette', () => {
    expect(chordColor(0)).toBe(CHORD_COLORS[0]);
    expect(chordColor(7)).toBe(CHORD_COLORS[7]);
    expect(chordColor(8)).toBe(CHORD_COLORS[0]);
    expect(chordColor(11)).toBe(CHORD_COLORS[3]);
  });
});
