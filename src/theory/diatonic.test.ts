import { describe, expect, it } from 'vitest';
import { diatonicTriads } from './diatonic';
import type { TriadQuality } from './types';

describe('diatonicTriads — major', () => {
  it('gives C major C Dm Em F G Am — six chords, no diminished vii', () => {
    expect(diatonicTriads('C', 'major')).toEqual([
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
    ]);
  });
});

describe('diatonicTriads — minor', () => {
  it('gives A minor Am C Dm Em F G — six chords, no diminished ii', () => {
    expect(diatonicTriads('A', 'minor')).toEqual([
      { root: 'A', quality: 'minor', number: 1 },
      { root: 'C', quality: 'major', number: 3 },
      { root: 'D', quality: 'minor', number: 4 },
      { root: 'E', quality: 'minor', number: 5 },
      { root: 'F', quality: 'major', number: 6 },
      { root: 'G', quality: 'major', number: 7 },
    ]);
  });

  const pattern: TriadQuality[] = ['minor', 'major', 'minor', 'minor', 'major', 'major'];

  for (const key of ['E', 'D', 'C#', 'Bb', 'G#']) {
    it(`follows the min-maj-min-min-maj-maj pattern in ${key} minor`, () => {
      expect(diatonicTriads(key, 'minor').map((t) => t.quality)).toEqual(pattern);
    });
  }

  it('spells the roots for the key — C# minor', () => {
    expect(diatonicTriads('C#', 'minor').map((t) => t.root)).toEqual([
      'C#',
      'E',
      'F#',
      'G#',
      'A',
      'B',
    ]);
  });

  it('shares the relative major triad set — A minor and C major are the same six chords', () => {
    const chord = (t: { root: string; quality: string }) => `${t.root}:${t.quality}`;
    expect(diatonicTriads('A', 'minor').map(chord).sort()).toEqual(
      diatonicTriads('C', 'major').map(chord).sort(),
    );
  });
});
