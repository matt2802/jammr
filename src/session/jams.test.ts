import { describe, expect, it } from 'vitest';
import { JAM_KEYS, PROGRESSIONS, randomJam } from './jams';
import { defaultPosition, gripsForProgression, pitchClass, triadsForNumbers } from '../theory';

describe('ready-made jams', () => {
  it('offers the looper keys and progressions', () => {
    expect(JAM_KEYS).toEqual(['C', 'G', 'D', 'A', 'E']);
    expect(PROGRESSIONS).toEqual([
      [1, 5, 6, 4],
      [1, 6, 4, 5],
      [1, 4, 5, 4],
      [1, 4, 1, 5],
      [1, 6, 2, 5],
      [6, 4, 1, 5],
      [6, 5, 4, 5],
      [6, 2, 3, 6],
    ]);
  });

  it('never repeats the current jam', () => {
    const current = { key: 'C', numbers: [1, 5, 6, 4] };
    for (let i = 0; i < 39; i++) {
      expect(randomJam(current, () => i / 39)).not.toEqual(current);
    }
  });

  it('can reach all 40 jams', () => {
    const all = Array.from({ length: 40 }, (_, i) => randomJam(null, () => (i + 0.5) / 40));
    expect(new Set(all.map((j) => JSON.stringify(j))).size).toBe(40);
  });

  it('excludes nothing when the current jam is a custom progression', () => {
    const custom = { key: 'C', numbers: [1, 2] };
    const all = Array.from({ length: 40 }, (_, i) => randomJam(custom, () => (i + 0.5) / 40));
    expect(new Set(all.map((j) => JSON.stringify(j))).size).toBe(40);
  });

  it.each(JAM_KEYS.flatMap((key) => PROGRESSIONS.map((numbers) => ({ key, numbers }))))(
    'starts $key $numbers with grips near each other',
    ({ key, numbers }) => {
      const keyPc = pitchClass(key);
      const frets = gripsForProgression(
        triadsForNumbers(key, numbers),
        keyPc,
        defaultPosition(keyPc),
      ).map(({ grip }) => grip.baseFret);
      expect(Math.max(...frets) - Math.min(...frets)).toBeLessThanOrEqual(4);
    },
  );
});
