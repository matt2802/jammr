import { describe, expect, it } from 'vitest';
import { pentatonicNotes } from './pentatonic';

describe('pentatonicNotes', () => {
  it('gives C major pentatonic C D E G A with degrees 1 2 3 5 6', () => {
    expect(pentatonicNotes('C')).toEqual({
      notes: ['C', 'D', 'E', 'G', 'A'],
      degrees: ['1', '2', '3', '5', '6'],
      pitchClasses: [0, 2, 4, 7, 9],
    });
  });

  it('spells for the key — Gb major pentatonic is Gb Ab Bb Db Eb', () => {
    expect(pentatonicNotes('Gb').notes).toEqual(['Gb', 'Ab', 'Bb', 'Db', 'Eb']);
  });
});
