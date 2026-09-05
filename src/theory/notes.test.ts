import { describe, expect, it } from 'vitest';
import {
  formatNote,
  interval,
  letterAt,
  parseNote,
  pitchClass,
  spellNote,
  transpose,
} from './notes';

describe('parseNote', () => {
  it('splits a bare letter into an upper-cased letter and a zero accidental', () => {
    expect(parseNote('c')).toEqual({ letter: 'C', accidental: 0 });
  });

  it('reads sharps and flats, ASCII or unicode', () => {
    expect(parseNote('F#')).toEqual({ letter: 'F', accidental: 1 });
    expect(parseNote('B♭')).toEqual({ letter: 'B', accidental: -1 });
    expect(parseNote('Bbb')).toEqual({ letter: 'B', accidental: -2 });
    expect(parseNote('Fx')).toEqual({ letter: 'F', accidental: 2 });
  });
});

describe('formatNote', () => {
  it('renders positive accidentals as sharps and negative as flats', () => {
    expect(formatNote({ letter: 'A', accidental: 1 })).toBe('A#');
    expect(formatNote({ letter: 'B', accidental: -1 })).toBe('Bb');
    expect(formatNote({ letter: 'C', accidental: 0 })).toBe('C');
  });
});

describe('pitchClass', () => {
  it('maps naturals to their chromatic index', () => {
    expect(pitchClass('C')).toBe(0);
    expect(pitchClass('G')).toBe(7);
  });

  it('applies accidentals and wraps around 12', () => {
    expect(pitchClass('C#')).toBe(1);
    expect(pitchClass('Db')).toBe(1);
    expect(pitchClass('B#')).toBe(0);
    expect(pitchClass('Cb')).toBe(11);
    expect(pitchClass('E#')).toBe(5);
    expect(pitchClass('Fb')).toBe(4);
    expect(pitchClass('Bbb')).toBe(9);
  });
});

describe('letterAt', () => {
  it('steps up the musical alphabet, wrapping past G', () => {
    expect(letterAt('F', 1)).toBe('G');
    expect(letterAt('B', 1)).toBe('C');
    expect(letterAt('A', 6)).toBe('G');
    expect(letterAt('C', 7)).toBe('C');
  });
});

describe('spellNote', () => {
  it('picks the accidental that lands the given letter on the target pitch class', () => {
    expect(spellNote('B', 10)).toBe('Bb');
    expect(spellNote('A', 10)).toBe('A#');
    expect(spellNote('E', 5)).toBe('E#');
    expect(spellNote('F', 4)).toBe('Fb');
    expect(spellNote('C', 11)).toBe('Cb');
  });

  it('prefers the near spelling when the raw difference wraps the octave', () => {
    expect(spellNote('B', 0)).toBe('B#');
    expect(spellNote('C', 11)).toBe('Cb');
  });
});

describe('interval', () => {
  it('measures the ascending semitone distance from one note to another', () => {
    expect(interval('C', 'E')).toBe(4);
    expect(interval('E', 'C')).toBe(8);
    expect(interval('C', 'C')).toBe(0);
    expect(interval('B', 'C')).toBe(1);
  });
});

describe('transpose', () => {
  it('returns the pitch class a number of semitones from the note', () => {
    expect(transpose('C', 4)).toBe(4);
    expect(transpose('A', 3)).toBe(0);
    expect(transpose('C', -1)).toBe(11);
  });
});
