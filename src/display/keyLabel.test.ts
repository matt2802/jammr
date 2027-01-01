import { describe, expect, it } from 'vitest';
import { keyLabel } from './keyLabel';
import { MAJOR_KEYS } from '../theory';

describe('keyLabel', () => {
  it('pairs every major key with its relative minor', () => {
    expect(MAJOR_KEYS.map(keyLabel)).toEqual([
      'C / Am',
      'Db / Bbm',
      'D / Bm',
      'Eb / Cm',
      'E / C#m',
      'F / Dm',
      'F# / D#m',
      'G / Em',
      'Ab / Fm',
      'A / F#m',
      'Bb / Gm',
      'B / G#m',
    ]);
  });
});
