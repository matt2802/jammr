import { describe, expect, it } from 'vitest';
import { initialSession, sessionReducer } from './reducer';
import type { Chord, Session } from './types';

const C: Chord = { root: 'C', quality: 'major', number: 1 };
const G: Chord = { root: 'G', quality: 'major', number: 5 };
const Am: Chord = { root: 'A', quality: 'minor', number: 6 };

function session(overrides: Partial<Session> = {}): Session {
  return { ...initialSession, ...overrides };
}

describe('sessionReducer — progression', () => {
  it('appends a chord to the end of the progression', () => {
    const next = sessionReducer(session({ progression: [C] }), { type: 'appendChord', chord: G });
    expect(next.progression).toEqual([C, G]);
  });

  it('removes a chord by slot', () => {
    const next = sessionReducer(session({ progression: [C, G, Am] }), {
      type: 'removeChord',
      slot: 1,
    });
    expect(next.progression).toEqual([C, Am]);
  });

  it('reindexes per-chord overrides when an earlier chord is removed', () => {
    const next = sessionReducer(
      session({ progression: [C, G, Am], perChordShapeOverrides: { 0: 1, 1: 2, 2: -1 } }),
      { type: 'removeChord', slot: 0 },
    );
    expect(next.perChordShapeOverrides).toEqual({ 0: 2, 1: -1 });
  });

  it('drops the removed slot from overrides', () => {
    const next = sessionReducer(
      session({ progression: [C, G, Am], perChordShapeOverrides: { 1: 2 } }),
      { type: 'removeChord', slot: 1 },
    );
    expect(next.perChordShapeOverrides).toEqual({});
  });

  it('swaps chords and their overrides when moving a slot', () => {
    const next = sessionReducer(
      session({ progression: [C, G, Am], perChordShapeOverrides: { 0: 1, 2: -2 } }),
      { type: 'moveChord', slot: 0, delta: 1 },
    );
    expect(next.progression).toEqual([G, C, Am]);
    expect(next.perChordShapeOverrides).toEqual({ 1: 1, 2: -2 });
  });

  it('ignores a move that would fall off either end', () => {
    const state = session({ progression: [C, G] });
    expect(sessionReducer(state, { type: 'moveChord', slot: 0, delta: -1 })).toBe(state);
    expect(sessionReducer(state, { type: 'moveChord', slot: 1, delta: 1 })).toBe(state);
  });
});

describe('sessionReducer — key and quality', () => {
  it('sets the key and restarts the progression', () => {
    const next = sessionReducer(
      session({ progression: [C, G], perChordShapeOverrides: { 0: 1 }, cagedPositionIndex: 3 }),
      { type: 'setKey', key: 'D' },
    );
    expect(next.key).toBe('D');
    expect(next.progression).toEqual([]);
    expect(next.perChordShapeOverrides).toEqual({});
    expect(next.cagedPositionIndex).toBe(1); // D major's first barre position, skipping open D
  });

  it('keeps the key when quality becomes minor', () => {
    const next = sessionReducer(session({ key: 'C', quality: 'major' }), {
      type: 'setQuality',
      quality: 'minor',
    });
    expect(next.quality).toBe('minor');
    expect(next.key).toBe('C');
  });

  it('keeps the key when quality becomes major', () => {
    const next = sessionReducer(session({ key: 'A', quality: 'minor' }), {
      type: 'setQuality',
      quality: 'major',
    });
    expect(next.quality).toBe('major');
    expect(next.key).toBe('A');
  });

  it('restarts the progression and resets the position when quality changes', () => {
    const next = sessionReducer(
      session({ key: 'C', quality: 'major', progression: [C, G], perChordShapeOverrides: { 0: 1 } }),
      { type: 'setQuality', quality: 'minor' },
    );
    expect(next.progression).toEqual([]);
    expect(next.perChordShapeOverrides).toEqual({});
  });

  it('ignores setting the quality it already has', () => {
    const state = session({ key: 'C', quality: 'major' });
    expect(sessionReducer(state, { type: 'setQuality', quality: 'major' })).toBe(state);
  });

  it('re-spells the held tonic to the target quality list on a parallel-key flip', () => {
    const toMinor = sessionReducer(session({ key: 'Eb', quality: 'major' }), {
      type: 'setQuality',
      quality: 'minor',
    });
    expect(toMinor.key).toBe('D#'); // MINOR_KEYS spells this pitch class D#

    const toMajor = sessionReducer(session({ key: 'G#', quality: 'minor' }), {
      type: 'setQuality',
      quality: 'major',
    });
    expect(toMajor.key).toBe('Ab'); // MAJOR_KEYS spells this pitch class Ab
  });
});

describe('sessionReducer — loading a parsed progression', () => {
  it('sets key, quality, and progression together', () => {
    const next = sessionReducer(session({ key: 'G', quality: 'major', progression: [G] }), {
      type: 'loadProgression',
      key: 'C',
      quality: 'major',
      progression: [Am, C, G],
    });
    expect(next.key).toBe('C');
    expect(next.quality).toBe('major');
    expect(next.progression).toEqual([Am, C, G]);
  });

  it('resets per-chord overrides and the CAGED position for the new key', () => {
    const next = sessionReducer(
      session({
        key: 'G',
        quality: 'major',
        progression: [G],
        perChordShapeOverrides: { 0: 2 },
        cagedPositionIndex: 3,
      }),
      { type: 'loadProgression', key: 'D', quality: 'major', progression: [C] },
    );
    expect(next.perChordShapeOverrides).toEqual({});
    expect(next.cagedPositionIndex).toBe(1); // D major's first barre position, skipping open D
  });

  it('leaves pentatonic filters and chord-tone degrees untouched', () => {
    const next = sessionReducer(
      session({ pentatonicFilters: ['box1'], chordToneDegrees: ['third'] }),
      { type: 'loadProgression', key: 'C', quality: 'major', progression: [C] },
    );
    expect(next.pentatonicFilters).toEqual(['box1']);
    expect(next.chordToneDegrees).toEqual(['third']);
  });
});

describe('sessionReducer — clearing the progression', () => {
  it('empties the progression but holds the current key and quality', () => {
    const next = sessionReducer(
      session({ key: 'D', quality: 'minor', progression: [C, G, Am] }),
      { type: 'clearProgression' },
    );
    expect(next.progression).toEqual([]);
    expect(next.key).toBe('D');
    expect(next.quality).toBe('minor');
  });

  it('resets per-chord overrides and the CAGED position', () => {
    const next = sessionReducer(
      session({
        key: 'D',
        quality: 'major',
        progression: [C, G],
        perChordShapeOverrides: { 0: 2 },
        cagedPositionIndex: 3,
      }),
      { type: 'clearProgression' },
    );
    expect(next.perChordShapeOverrides).toEqual({});
    expect(next.cagedPositionIndex).toBe(1); // D major's first barre position, skipping open D
  });
});

describe('sessionReducer — shape controls', () => {
  it('steps the global position, clamped to the key CAGED ladder', () => {
    const base = session({ key: 'C', quality: 'major', cagedPositionIndex: 0 });
    expect(sessionReducer(base, { type: 'stepPosition', delta: -1 }).cagedPositionIndex).toBe(0);
    expect(sessionReducer(base, { type: 'stepPosition', delta: 1 }).cagedPositionIndex).toBe(1);
    // C major has four positions (indices 0..3).
    const top = session({ key: 'C', quality: 'major', cagedPositionIndex: 3 });
    expect(sessionReducer(top, { type: 'stepPosition', delta: 1 }).cagedPositionIndex).toBe(3);
  });

  it('nudges a single chord and leaves the others untouched', () => {
    const next = sessionReducer(session({ progression: [C, G, Am] }), {
      type: 'nudgeChord',
      slot: 1,
      delta: 1,
    });
    expect(next.perChordShapeOverrides).toEqual({ 1: 1 });
  });

  it('clears a chord override that returns to zero', () => {
    const nudgedUp = sessionReducer(session({ progression: [C, G] }), {
      type: 'nudgeChord',
      slot: 0,
      delta: 1,
    });
    const backDown = sessionReducer(nudgedUp, { type: 'nudgeChord', slot: 0, delta: -1 });
    expect(backDown.perChordShapeOverrides).toEqual({});
  });

  it('does not overshoot — one nudge down moves down even after nudging up past the top', () => {
    let state = session({ progression: [C] });
    for (let i = 0; i < 8; i++) {
      state = sessionReducer(state, { type: 'nudgeChord', slot: 0, delta: 1 });
    }
    const atTop = state.perChordShapeOverrides[0];
    const down = sessionReducer(state, { type: 'nudgeChord', slot: 0, delta: -1 });
    expect(down.perChordShapeOverrides[0]).toBe(atTop - 1);
  });

  it('ignores a nudge for an empty slot', () => {
    const state = session({ progression: [C] });
    expect(sessionReducer(state, { type: 'nudgeChord', slot: 5, delta: 1 })).toBe(state);
  });
});

describe('sessionReducer — pentatonic filters', () => {
  it('starts with no subset lifted out — just the faint full-scale wash', () => {
    expect(initialSession.pentatonicFilters).toEqual([]);
  });

  it('turns a filter off when it is on', () => {
    const next = sessionReducer(session({ pentatonicFilters: ['box1', 'box4'] }), {
      type: 'togglePentatonicFilter',
      filter: 'box1',
    });
    expect(next.pentatonicFilters).toEqual(['box4']);
  });

  it('turns a filter on when it is off', () => {
    const next = sessionReducer(session({ pentatonicFilters: [] }), {
      type: 'togglePentatonicFilter',
      filter: 'box1',
    });
    expect(next.pentatonicFilters).toEqual(['box1']);
  });

  it('leaves the filters untouched when the key or quality changes', () => {
    const filters: Session['pentatonicFilters'] = ['box1Diagonal', 'box4'];
    expect(
      sessionReducer(session({ pentatonicFilters: filters }), { type: 'setKey', key: 'D' })
        .pentatonicFilters,
    ).toEqual(filters);
    expect(
      sessionReducer(session({ key: 'C', quality: 'major', pentatonicFilters: filters }), {
        type: 'setQuality',
        quality: 'minor',
      }).pentatonicFilters,
    ).toEqual(filters);
  });
});

describe('sessionReducer — chord-tone degrees', () => {
  it('starts with no chord-tone degree highlighted on the board', () => {
    expect(initialSession.chordToneDegrees).toEqual([]);
  });

  it('turns a degree on when it is off', () => {
    const next = sessionReducer(session(), { type: 'toggleChordToneDegree', degree: 'third' });
    expect(next.chordToneDegrees).toEqual(['third']);
  });

  it('turns a degree off when it is on', () => {
    const next = sessionReducer(session({ chordToneDegrees: ['root', 'third'] }), {
      type: 'toggleChordToneDegree',
      degree: 'third',
    });
    expect(next.chordToneDegrees).toEqual(['root']);
  });

  it('is an independent multi-select', () => {
    let next = sessionReducer(session(), { type: 'toggleChordToneDegree', degree: 'root' });
    next = sessionReducer(next, { type: 'toggleChordToneDegree', degree: 'fifth' });
    expect(next.chordToneDegrees).toEqual(['root', 'fifth']);
  });

  it('leaves the degrees untouched when the key or quality changes', () => {
    const degrees: Session['chordToneDegrees'] = ['third', 'fifth'];
    expect(
      sessionReducer(session({ chordToneDegrees: degrees }), { type: 'setKey', key: 'D' })
        .chordToneDegrees,
    ).toEqual(degrees);
    expect(
      sessionReducer(session({ key: 'C', quality: 'major', chordToneDegrees: degrees }), {
        type: 'setQuality',
        quality: 'minor',
      }).chordToneDegrees,
    ).toEqual(degrees);
  });
});
