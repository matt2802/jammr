import { describe, expect, it } from 'vitest';
import { JAM_KEYS, randomJam } from './jams';
import { PROGRESSIONS } from '../content/progressions';
import { defaultPosition, gripsForProgression, pitchClass, triadsForNumbers } from '../theory';

describe('ready-made jams', () => {
  const total = JAM_KEYS.length * PROGRESSIONS.length;
  const everyPick = (current: Parameters<typeof randomJam>[0]) =>
    Array.from({ length: total }, (_, i) => randomJam(current, () => (i + 0.5) / total));

  it('offers the looper keys', () => {
    expect(JAM_KEYS).toEqual(['C', 'G', 'D', 'A', 'E']);
  });

  it('never repeats the current jam', () => {
    const current = { key: JAM_KEYS[0], numbers: PROGRESSIONS[0].numbers };
    for (const jam of everyPick(current)) expect(jam).not.toEqual(current);
  });

  it('can reach every jam', () => {
    expect(new Set(everyPick(null).map((j) => JSON.stringify(j))).size).toBe(total);
  });

  it('excludes nothing when the current jam is not a ready-made one', () => {
    // F is not a looper key, so no progression the owner adds can make this one ready-made.
    const custom = { key: 'F', numbers: [1, 2] };
    expect(new Set(everyPick(custom).map((j) => JSON.stringify(j))).size).toBe(total);
  });

  // Written out here: it checks the grip picking, whatever is in content/progressions.md.
  const samples = [
    [1, 5, 6, 4],
    [1, 6, 4, 5],
    [1, 4, 5, 4],
    [1, 4, 1, 5],
    [1, 6, 2, 5],
    [6, 4, 1, 5],
    [6, 5, 4, 5],
    [6, 1, 5, 4],
  ];

  it.each(JAM_KEYS.flatMap((key) => samples.map((numbers) => ({ key, numbers }))))(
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
