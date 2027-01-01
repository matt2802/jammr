import { describe, expect, it } from 'vitest';
import { defaultPosition, pitchClass, triadsForNumbers } from '../theory';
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

describe('sessionReducer — key', () => {
  it('sets the key and moves to its default position', () => {
    const next = sessionReducer(
      session({ progression: [C, G], perChordShapeOverrides: { 0: 1 }, cagedPositionIndex: 3 }),
      { type: 'setKey', key: 'D' },
    );
    expect(next.key).toBe('D');
    expect(next.perChordShapeOverrides).toEqual({});
    expect(next.cagedPositionIndex).toBe(1); // D major's first barre position, skipping open D
  });

  it('keeps the numbers and transposes every slot, repeats included', () => {
    const next = sessionReducer(
      session({
        progression: triadsForNumbers('C', [1, 4, 5, 4]),
        perChordShapeOverrides: { 0: 1 },
        cagedPositionIndex: 3,
      }),
      { type: 'setKey', key: 'D' },
    );
    expect(next.progression).toEqual(triadsForNumbers('D', [1, 4, 5, 4]));
    expect(next.perChordShapeOverrides).toEqual({});
    expect(next.cagedPositionIndex).toBe(defaultPosition(pitchClass('D')));
  });
});

describe('sessionReducer — jams', () => {
  it('starts with no jam and the picker closed', () => {
    expect(initialSession).toMatchObject({ started: false, editing: false });
  });

  it('startJam replaces everything, even mid-edit', () => {
    const next = sessionReducer(
      session({
        started: true,
        editing: true,
        perChordShapeOverrides: { 0: 1 },
        cagedPositionIndex: 3,
      }),
      { type: 'startJam', jam: { key: 'G', numbers: [6, 4, 1, 5] } },
    );
    expect(next).toEqual({
      key: 'G',
      progression: triadsForNumbers('G', [6, 4, 1, 5]),
      cagedPositionIndex: defaultPosition(pitchClass('G')),
      perChordShapeOverrides: {},
      started: true,
      editing: false,
      soloHighlights: [],
    });
  });

  it('startCustom keeps the key, empties the chords and opens the picker', () => {
    const next = sessionReducer(
      session({
        key: 'A',
        progression: [C, G],
        perChordShapeOverrides: { 0: 1 },
        cagedPositionIndex: 3,
      }),
      { type: 'startCustom' },
    );
    expect(next).toEqual({
      key: 'A',
      progression: [],
      cagedPositionIndex: defaultPosition(pitchClass('A')),
      perChordShapeOverrides: {},
      started: true,
      editing: true,
      soloHighlights: [],
    });
  });

  it('opens and closes the picker without touching the chords', () => {
    const state = session({ started: true, progression: [C, G] });
    const open = sessionReducer(state, { type: 'setEditing', editing: true });
    expect(open).toEqual({ ...state, editing: true });
    expect(sessionReducer(open, { type: 'setEditing', editing: false })).toEqual(state);
  });
});

describe('sessionReducer — solo highlights', () => {
  it('starts with none', () => {
    expect(initialSession.soloHighlights).toEqual([]);
  });

  it('toggles one highlight on and off without touching the others', () => {
    const toggle = { type: 'toggleSoloHighlight', highlight: 'diagonal4' } as const;
    const on = sessionReducer(session({ soloHighlights: ['shape1'] }), toggle);
    expect(on.soloHighlights).toEqual(['shape1', 'diagonal4']);
    expect(sessionReducer(on, toggle).soloHighlights).toEqual(['shape1']);
  });

  it.each([
    { type: 'startJam', jam: { key: 'G', numbers: [1, 4] } },
    { type: 'startCustom' },
    { type: 'setKey', key: 'D' },
  ] as const)('$type keeps them', (action) => {
    const next = sessionReducer(session({ soloHighlights: ['shape4'] }), action);
    expect(next.soloHighlights).toEqual(['shape4']);
  });
});

describe('sessionReducer — shape controls', () => {
  it('steps the global position, clamped to the key CAGED ladder', () => {
    const base = session({ key: 'C', cagedPositionIndex: 0 });
    expect(sessionReducer(base, { type: 'stepPosition', delta: -1 }).cagedPositionIndex).toBe(0);
    expect(sessionReducer(base, { type: 'stepPosition', delta: 1 }).cagedPositionIndex).toBe(1);
    // C major has four positions (indices 0..3).
    const top = session({ key: 'C', cagedPositionIndex: 3 });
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
