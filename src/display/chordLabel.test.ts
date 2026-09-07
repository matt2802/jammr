import { describe, expect, it } from 'vitest';
import { chordLabel } from './chordLabel';
import type { Chord } from '../session';

const C: Chord = { root: 'C', quality: 'major', number: 1 };
const Dm: Chord = { root: 'D', quality: 'minor', number: 2 };
const Am: Chord = { root: 'A', quality: 'minor', number: 6 };

describe('chordLabel', () => {
  it('names a chord with a quality suffix', () => {
    expect(chordLabel(C, 'name')).toBe('C');
    expect(chordLabel(Dm, 'name')).toBe('Dm');
    expect(chordLabel(Am, 'name')).toBe('Am');
  });

  it('numbers a chord with its Roman numeral, cased by quality', () => {
    expect(chordLabel(C, 'number')).toBe('I');
    expect(chordLabel(Dm, 'number')).toBe('ii');
    expect(chordLabel(Am, 'number')).toBe('vi');
  });
});
