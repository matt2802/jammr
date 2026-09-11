import { describe, expect, it } from 'vitest';
import { chordName, chordNumeral } from './chordLabel';
import type { Chord } from '../session';

const C: Chord = { root: 'C', quality: 'major', number: 1 };
const Dm: Chord = { root: 'D', quality: 'minor', number: 2 };
const Am: Chord = { root: 'A', quality: 'minor', number: 6 };

describe('chordName', () => {
  it('names a chord with a quality suffix', () => {
    expect(chordName(C)).toBe('C');
    expect(chordName(Dm)).toBe('Dm');
    expect(chordName(Am)).toBe('Am');
  });
});

describe('chordNumeral', () => {
  it('numbers a chord with its Roman numeral, cased by quality', () => {
    expect(chordNumeral(C)).toBe('I');
    expect(chordNumeral(Dm)).toBe('ii');
    expect(chordNumeral(Am)).toBe('vi');
  });
});
