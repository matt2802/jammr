import { describe, expect, it } from 'vitest';
import { inferKey, resolveProgression } from './inferKey';

describe('inferKey', () => {
  it('infers A minor for Am F C G — the tied relative pair resolves to whichever the first chord names, with C major as the top alternative', () => {
    const { best, alternatives } = inferKey([
      { root: 'A', quality: 'minor' },
      { root: 'F', quality: 'major' },
      { root: 'C', quality: 'major' },
      { root: 'G', quality: 'major' },
    ]);
    expect(best).toEqual({ tonic: 'A', quality: 'minor', score: 1 });
    expect(alternatives[0]).toEqual({ tonic: 'C', quality: 'major', score: 1 });
  });

  it('infers C major for the same six chords reordered to start on C', () => {
    const { best, alternatives } = inferKey([
      { root: 'C', quality: 'major' },
      { root: 'F', quality: 'major' },
      { root: 'G', quality: 'major' },
      { root: 'A', quality: 'minor' },
    ]);
    expect(best).toEqual({ tonic: 'C', quality: 'major', score: 1 });
    expect(alternatives[0]).toEqual({ tonic: 'A', quality: 'minor', score: 1 });
  });

  it('infers G major for G D Em C', () => {
    const { best } = inferKey([
      { root: 'G', quality: 'major' },
      { root: 'D', quality: 'major' },
      { root: 'E', quality: 'minor' },
      { root: 'C', quality: 'major' },
    ]);
    expect(best).toEqual({ tonic: 'G', quality: 'major', score: 1 });
  });

  it('falls back to the major-first rule when the first chord is not either tied tonic', () => {
    // F, the IV of C major / VI of A minor, breaks no tie itself — major still wins.
    const { best } = inferKey([
      { root: 'F', quality: 'major' },
      { root: 'C', quality: 'major' },
      { root: 'G', quality: 'major' },
      { root: 'A', quality: 'minor' },
    ]);
    expect(best).toEqual({ tonic: 'C', quality: 'major', score: 1 });
  });

  it('scores every one of the 24 candidate keys', () => {
    const { best, alternatives } = inferKey([{ root: 'C', quality: 'major' }]);
    expect([best, ...alternatives]).toHaveLength(24);
  });

  it('never throws on a progression with no perfect diatonic fit, and still returns a best guess', () => {
    const result = inferKey([
      { root: 'C', quality: 'major' },
      { root: 'F#', quality: 'major' },
    ]);
    expect(result.best.score).toBeLessThan(1);
    expect(result.best.score).toBeGreaterThanOrEqual(0);
  });

  it('gives a single chord a full score against every key that contains it', () => {
    const { best } = inferKey([{ root: 'C', quality: 'major' }]);
    expect(best.score).toBe(1);
  });
});

describe('resolveProgression', () => {
  it('maps parsed chords onto the candidate key\'s scale-degree numbers', () => {
    expect(
      resolveProgression(
        [
          { root: 'A', quality: 'minor' },
          { root: 'F', quality: 'major' },
          { root: 'C', quality: 'major' },
          { root: 'G', quality: 'major' },
        ],
        { tonic: 'C', quality: 'major' },
      ),
    ).toEqual([
      { root: 'A', quality: 'minor', number: 6 },
      { root: 'F', quality: 'major', number: 4 },
      { root: 'C', quality: 'major', number: 1 },
      { root: 'G', quality: 'major', number: 5 },
    ]);
  });

  it('uses the matching scale degree even when the parsed quality is not the diatonic one, flagged out of key', () => {
    expect(
      resolveProgression([{ root: 'D', quality: 'major' }], { tonic: 'C', quality: 'major' }),
    ).toEqual([{ root: 'D', quality: 'major', number: 2, outOfKey: true }]);
  });

  it('falls back to degree 1 for a chord whose root is outside the key entirely, flagged out of key, without crashing', () => {
    expect(
      resolveProgression([{ root: 'F#', quality: 'major' }], { tonic: 'C', quality: 'major' }),
    ).toEqual([{ root: 'F#', quality: 'major', number: 1, outOfKey: true }]);
  });
});
