import { describe, expect, it } from 'vitest';
import { MAJOR_KEYS, MINOR_KEYS, majorScale, relativeMajor, relativeMinor } from './keys';

describe('MAJOR_KEYS', () => {
  it('lists 12 major keys in chromatic order from C, one per pitch class', () => {
    expect(MAJOR_KEYS).toEqual([
      'C',
      'Db',
      'D',
      'Eb',
      'E',
      'F',
      'F#',
      'G',
      'Ab',
      'A',
      'Bb',
      'B',
    ]);
  });

  it('keeps one spelling per pitch class, dropping enharmonic equivalents', () => {
    for (const dropped of ['C#', 'D#', 'Gb', 'A#', 'Cb']) {
      expect(MAJOR_KEYS).not.toContain(dropped);
    }
  });
});

describe('majorScale', () => {
  const scales: Record<string, string[]> = {
    C: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
    G: ['G', 'A', 'B', 'C', 'D', 'E', 'F#'],
    D: ['D', 'E', 'F#', 'G', 'A', 'B', 'C#'],
    A: ['A', 'B', 'C#', 'D', 'E', 'F#', 'G#'],
    E: ['E', 'F#', 'G#', 'A', 'B', 'C#', 'D#'],
    B: ['B', 'C#', 'D#', 'E', 'F#', 'G#', 'A#'],
    'F#': ['F#', 'G#', 'A#', 'B', 'C#', 'D#', 'E#'],
    'C#': ['C#', 'D#', 'E#', 'F#', 'G#', 'A#', 'B#'],
    F: ['F', 'G', 'A', 'Bb', 'C', 'D', 'E'],
    Bb: ['Bb', 'C', 'D', 'Eb', 'F', 'G', 'A'],
    Eb: ['Eb', 'F', 'G', 'Ab', 'Bb', 'C', 'D'],
    Ab: ['Ab', 'Bb', 'C', 'Db', 'Eb', 'F', 'G'],
    Db: ['Db', 'Eb', 'F', 'Gb', 'Ab', 'Bb', 'C'],
    Gb: ['Gb', 'Ab', 'Bb', 'Cb', 'Db', 'Eb', 'F'],
    Cb: ['Cb', 'Db', 'Eb', 'Fb', 'Gb', 'Ab', 'Bb'],
  };

  for (const [key, expected] of Object.entries(scales)) {
    it(`spells ${key} major as ${expected.join(' ')}`, () => {
      expect(majorScale(key)).toEqual(expected);
    });
  }

  it('spells F major with a flat sixth, not a sharp fifth', () => {
    expect(majorScale('F')).toContain('Bb');
    expect(majorScale('F')).not.toContain('A#');
  });

  it('spells E major with four sharps on F G C D', () => {
    expect(majorScale('E')).toEqual(expect.arrayContaining(['F#', 'G#', 'C#', 'D#']));
  });
});

describe('relativeMinor', () => {
  const pairs: Record<string, string> = {
    C: 'A',
    G: 'E',
    D: 'B',
    A: 'F#',
    E: 'C#',
    B: 'G#',
    'F#': 'D#',
    'C#': 'A#',
    F: 'D',
    Bb: 'G',
    Eb: 'C',
    Ab: 'F',
    Db: 'Bb',
    Gb: 'Eb',
    Cb: 'Ab',
  };

  for (const [major, minor] of Object.entries(pairs)) {
    it(`is ${minor} minor for ${major} major`, () => {
      expect(relativeMinor(major)).toBe(minor);
    });
  }
});

describe('relativeMajor', () => {
  const pairs: Record<string, string> = {
    A: 'C',
    E: 'G',
    B: 'D',
    'F#': 'A',
    'C#': 'E',
    'G#': 'B',
    'D#': 'F#',
    'A#': 'C#',
    D: 'F',
    G: 'Bb',
    C: 'Eb',
    F: 'Ab',
    Bb: 'Db',
    Eb: 'Gb',
    Ab: 'Cb',
  };

  for (const [minor, major] of Object.entries(pairs)) {
    it(`is ${major} major for ${minor} minor`, () => {
      expect(relativeMajor(minor)).toBe(major);
    });
  }

  it('is the inverse of relativeMinor across every major key', () => {
    for (const key of MAJOR_KEYS) {
      expect(relativeMajor(relativeMinor(key))).toBe(key);
    }
  });
});

describe('MINOR_KEYS', () => {
  it('lists 12 minor keys in chromatic order from C, one per pitch class', () => {
    expect(MINOR_KEYS).toEqual([
      'C',
      'C#',
      'D',
      'D#',
      'E',
      'F',
      'F#',
      'G',
      'G#',
      'A',
      'Bb',
      'B',
    ]);
  });

  it('keeps one spelling per pitch class, dropping enharmonic equivalents', () => {
    for (const dropped of ['Db', 'Eb', 'Gb', 'Ab', 'A#', 'Cb']) {
      expect(MINOR_KEYS).not.toContain(dropped);
    }
  });
});
