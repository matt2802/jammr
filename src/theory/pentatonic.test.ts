import { describe, expect, it } from 'vitest';
import { pentatonicNotes } from './pentatonic';

describe('pentatonicNotes — major', () => {
  it('gives C major pentatonic C D E G A with degrees 1 2 3 5 6', () => {
    expect(pentatonicNotes('C', 'major')).toEqual({
      notes: ['C', 'D', 'E', 'G', 'A'],
      degrees: ['1', '2', '3', '5', '6'],
      pitchClasses: [0, 2, 4, 7, 9],
    });
  });

  it('spells for the key — Gb major pentatonic is Gb Ab Bb Db Eb', () => {
    expect(pentatonicNotes('Gb', 'major').notes).toEqual(['Gb', 'Ab', 'Bb', 'Db', 'Eb']);
  });
});

describe('pentatonicNotes — minor', () => {
  it('gives A minor pentatonic A C D E G with degrees 1 b3 4 5 b7', () => {
    expect(pentatonicNotes('A', 'minor')).toEqual({
      notes: ['A', 'C', 'D', 'E', 'G'],
      degrees: ['1', 'b3', '4', '5', 'b7'],
      pitchClasses: [9, 0, 2, 4, 7],
    });
  });

  it('spells for the key — F# minor pentatonic is F# A B C# E', () => {
    expect(pentatonicNotes('F#', 'minor').notes).toEqual(['F#', 'A', 'B', 'C#', 'E']);
  });
});

describe('relative major and minor share the pentatonic', () => {
  const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);

  it('C major and A minor cover the same pitch classes', () => {
    expect(sorted(pentatonicNotes('C', 'major').pitchClasses)).toEqual([0, 2, 4, 7, 9]);
    expect(sorted(pentatonicNotes('A', 'minor').pitchClasses)).toEqual([0, 2, 4, 7, 9]);
  });

  it('G major and E minor cover the same pitch classes', () => {
    expect(sorted(pentatonicNotes('G', 'major').pitchClasses)).toEqual(
      sorted(pentatonicNotes('E', 'minor').pitchClasses),
    );
  });
});
