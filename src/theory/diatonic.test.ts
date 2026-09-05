import { describe, expect, it } from 'vitest';
import { diatonicTriads } from './diatonic';
import type { TriadQuality } from './types';

describe('diatonicTriads — major', () => {
  it('gives C major C Dm Em F G Am B°, numbered 1–7', () => {
    expect(diatonicTriads('C', 'major')).toEqual([
      { root: 'C', quality: 'major', number: 1 },
      { root: 'D', quality: 'minor', number: 2 },
      { root: 'E', quality: 'minor', number: 3 },
      { root: 'F', quality: 'major', number: 4 },
      { root: 'G', quality: 'major', number: 5 },
      { root: 'A', quality: 'minor', number: 6 },
      { root: 'B', quality: 'diminished', number: 7 },
    ]);
  });

  const pattern: TriadQuality[] = [
    'major',
    'minor',
    'minor',
    'major',
    'major',
    'minor',
    'diminished',
  ];

  for (const key of ['G', 'F', 'Bb', 'E', 'Db']) {
    it(`follows the maj-min-min-maj-maj-min-dim pattern in ${key} major`, () => {
      expect(diatonicTriads(key, 'major').map((t) => t.quality)).toEqual(pattern);
    });
  }

  it('spells the roots for the key — F# major', () => {
    expect(diatonicTriads('F#', 'major').map((t) => t.root)).toEqual([
      'F#',
      'G#',
      'A#',
      'B',
      'C#',
      'D#',
      'E#',
    ]);
  });
});

describe('diatonicTriads — minor', () => {
  it('is not implemented yet and throws', () => {
    expect(() => diatonicTriads('A', 'minor')).toThrow();
  });
});
