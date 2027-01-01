import { describe, expect, it } from 'vitest';
import { diatonicTriads, triadsForNumbers } from './diatonic';
import type { TriadQuality } from './types';

describe('diatonicTriads', () => {
  it('gives C major C Dm Em F G Am — six chords, no diminished vii', () => {
    expect(diatonicTriads('C')).toEqual([
      { root: 'C', quality: 'major', number: 1 },
      { root: 'D', quality: 'minor', number: 2 },
      { root: 'E', quality: 'minor', number: 3 },
      { root: 'F', quality: 'major', number: 4 },
      { root: 'G', quality: 'major', number: 5 },
      { root: 'A', quality: 'minor', number: 6 },
    ]);
  });

  const pattern: TriadQuality[] = ['major', 'minor', 'minor', 'major', 'major', 'minor'];

  for (const key of ['G', 'F', 'Bb', 'E', 'Db']) {
    it(`follows the maj-min-min-maj-maj-min pattern in ${key} major`, () => {
      expect(diatonicTriads(key).map((t) => t.quality)).toEqual(pattern);
    });
  }

  it('spells the roots for the key — F# major', () => {
    expect(diatonicTriads('F#').map((t) => t.root)).toEqual(['F#', 'G#', 'A#', 'B', 'C#', 'D#']);
  });
});

describe('triadsForNumbers', () => {
  it('turns numbers into the chords of the key, in the order given', () => {
    expect(triadsForNumbers('G', [6, 4, 1, 5]).map((t) => t.root)).toEqual(['E', 'C', 'G', 'D']);
  });

  it('throws on a number outside 1–6', () => {
    expect(() => triadsForNumbers('G', [7])).toThrow();
  });
});
