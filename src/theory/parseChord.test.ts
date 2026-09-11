import { describe, expect, it } from 'vitest';
import { parseChord, parseProgression } from './parseChord';

describe('parseChord', () => {
  const majors: [string, string][] = [
    ['C', 'C'],
    ['c', 'C'],
    ['F#', 'F#'],
    ['f#', 'F#'],
    ['Bb', 'Bb'],
    ['Cmaj', 'C'],
    ['CMAJ', 'C'],
  ];

  for (const [token, root] of majors) {
    it(`reads "${token}" as ${root} major`, () => {
      expect(parseChord(token)).toEqual({ root, quality: 'major' });
    });
  }

  const minors: [string, string][] = [
    ['Am', 'A'],
    ['am', 'A'],
    ['Amin', 'A'],
    ['A-', 'A'],
    ['Bbm', 'Bb'],
    ['F#m', 'F#'],
  ];

  for (const [token, root] of minors) {
    it(`reads "${token}" as ${root} minor`, () => {
      expect(parseChord(token)).toEqual({ root, quality: 'minor' });
    });
  }

  it('folds a bare "M" suffix into minor, same as lowercase "m" — case tolerance beats the rare bare-M-for-major convention', () => {
    expect(parseChord('AM')).toEqual({ root: 'A', quality: 'minor' });
  });

  const diminished: [string, string][] = [
    ['Bdim', 'B'],
    ['bdim', 'B'],
    ['B°', 'B'],
    ['Bo', 'B'],
  ];

  for (const [token, root] of diminished) {
    it(`reads "${token}" as ${root} diminished`, () => {
      expect(parseChord(token)).toEqual({ root, quality: 'diminished' });
    });
  }

  it('tolerates surrounding whitespace', () => {
    expect(parseChord('  Am  ')).toEqual({ root: 'A', quality: 'minor' });
  });

  const invalid = ['', 'H', '7', 'Csus4', 'C7', 'X', 'Cadd9'];

  for (const token of invalid) {
    it(`rejects "${token}" as unparseable`, () => {
      expect(parseChord(token)).toBeNull();
    });
  }
});

describe('parseProgression', () => {
  it('parses a space-separated progression', () => {
    expect(parseProgression('Am F C G')).toEqual({
      chords: [
        { root: 'A', quality: 'minor' },
        { root: 'F', quality: 'major' },
        { root: 'C', quality: 'major' },
        { root: 'G', quality: 'major' },
      ],
    });
  });

  it('tolerates commas and extra spacing between chords', () => {
    expect(parseProgression('Am,  F,C ,G')).toEqual({
      chords: [
        { root: 'A', quality: 'minor' },
        { root: 'F', quality: 'major' },
        { root: 'C', quality: 'major' },
        { root: 'G', quality: 'major' },
      ],
    });
  });

  it('collects every unparseable token as an error', () => {
    expect(parseProgression('Am Xyz F Foo')).toEqual({
      errors: ['Couldn\'t parse "Xyz"', 'Couldn\'t parse "Foo"'],
    });
  });

  it('reports an error for empty input', () => {
    expect(parseProgression('   ')).toEqual({
      errors: ['Type a progression, e.g. "Am F C G"'],
    });
  });
});
