import { describe, expect, it } from 'vitest';
import { fill } from './fill';
import { MAJOR_KEYS, diagonalExtension, interval, pitchClass, relativeMinor } from '../theory';
import { OPEN_STRING_PC } from '../theory/tuning';

describe('fill', () => {
  it.each([
    ['{{key}}', 'C / Am'],
    ['{{major}}', 'C'],
    ['{{minor}}', 'Am'],
    ['{{minor-root}}', 'A'],
    ['{{chords 1 5 6 4}}', 'C–G–Am–F'],
    ['{{numbers 1 5 6 4}}', 'I–V–vi–IV'],
    ['{{key-up}}', 'D / Bm'],
    ['{{chords-up 1 5 6 4}}', 'D–A–Bm–G'],
    ['{{shape1-frets}}', '5 to 8'],
    ['{{shape4-frets}}', '12 to 15'],
    ['{{lower-shape}}', '1'],
    ['{{upper-shape}}', '4'],
    ['{{upper-fret}}', '12'],
  ])('fills %s', (placeholder, value) => {
    expect(fill(placeholder, 'C')).toBe(value);
  });

  it('fills every placeholder in a text, with or without inner spaces', () => {
    expect(fill('In {{ key }}, play {{chords 1  4}}.', 'G')).toBe('In G / Em, play G–C.');
  });

  it.each(['{{chrods 1}}', '{{chords 7}}', '{{chords 1,4}}', '{{chords}}', '{{key 1}}', '{{}}'])(
    'refuses %s, quoting it',
    (placeholder) => {
      expect(() => fill(`In ${placeholder}.`, 'C')).toThrow(`"${placeholder}"`);
    },
  );

  it('refuses a placeholder that is never closed', () => {
    expect(() => fill('In {{key}.', 'C')).toThrow(/"{{"/);
  });

  it.each(MAJOR_KEYS)('names the right chords in %s, and two frets higher', (key) => {
    const up = fill('{{key-up}}', key).split(' / ')[0];
    expect(interval(key, up)).toBe(2);
    for (const [placeholder, tonic] of [
      ['{{chords 1 5 6 4}}', key],
      ['{{chords-up 1 5 6 4}}', up],
    ]) {
      const chords = fill(placeholder, key).split('–');
      expect(chords.map((chord) => interval(tonic, chord.replace('m', '')))).toEqual([0, 7, 9, 5]);
      expect(chords.map((chord) => chord.endsWith('m'))).toEqual([false, false, true, false]);
    }
  });

  it.each(MAJOR_KEYS)('puts the shapes and their roots on the right frets in %s', (key) => {
    const sounding = (string: number, fret: number) => (OPEN_STRING_PC[string - 1] + fret) % 12;
    for (const [placeholder, string] of [
      ['{{shape1-frets}}', 6],
      ['{{shape4-frets}}', 5],
    ] as const) {
      const [low, high] = fill(placeholder, key).split(' to ').map(Number);
      expect(sounding(string, low)).toBe(pitchClass(relativeMinor(key)));
      expect(sounding(string, high)).toBe(pitchClass(key));
    }

    const lower = Number(fill('{{lower-shape}}', key)) as 1 | 4;
    expect([lower, Number(fill('{{upper-shape}}', key))].sort()).toEqual([1, 4]);
    const run = diagonalExtension(key, lower);
    const top = Number(fill('{{upper-fret}}', key));
    expect(run).toContainEqual(expect.objectContaining({ string: 1, fret: top }));
    expect(Math.max(...run.map((tone) => tone.fret))).toBe(top);
  });
});
