/**
 * Pure reducer for the `Session`. The one subtlety: `perChordShapeOverrides` is keyed by
 * progression slot, so removing or moving a chord has to shift those keys or a nudge set
 * on one chord would silently jump to another.
 */

import {
  defaultPosition,
  gripChoices,
  pitchClass,
  stepPosition as stepCagedPosition,
  tonicFor,
} from '../theory';
import type { Session, SessionAction } from './types';

export const initialSession: Session = {
  key: 'C',
  quality: 'major',
  progression: [],
  cagedPositionIndex: defaultPosition(pitchClass('C'), 'major'),
  perChordShapeOverrides: {},
  labelStyle: 'number',
  pentatonicFilters: [],
  activeChordToneChords: [],
};

/** Drop the removed slot and slide every higher slot key down by one. */
function overridesAfterRemove(
  overrides: Record<number, number>,
  removed: number,
): Record<number, number> {
  const next: Record<number, number> = {};
  for (const [key, value] of Object.entries(overrides)) {
    const slot = Number(key);
    if (slot < removed) next[slot] = value;
    else if (slot > removed) next[slot - 1] = value;
  }
  return next;
}

/** Swap the override values held at two slot keys. */
function overridesAfterSwap(
  overrides: Record<number, number>,
  a: number,
  b: number,
): Record<number, number> {
  const next = { ...overrides };
  const valueA = next[a];
  const valueB = next[b];
  delete next[a];
  delete next[b];
  if (valueB !== undefined) next[a] = valueB;
  if (valueA !== undefined) next[b] = valueA;
  return next;
}

/** Drop the removed slot from the highlight list and slide higher slots down by one. */
function highlightsAfterRemove(highlights: number[], removed: number): number[] {
  return highlights.filter((slot) => slot !== removed).map((slot) => (slot > removed ? slot - 1 : slot));
}

/** Move a highlight between two swapped slot indices. */
function highlightsAfterSwap(highlights: number[], a: number, b: number): number[] {
  return highlights.map((slot) => (slot === a ? b : slot === b ? a : slot));
}

/** A fresh, empty progression for a new key, starting at that key's default position. */
function restart(session: Session, patch: Partial<Session>): Session {
  const key = patch.key ?? session.key;
  const quality = patch.quality ?? session.quality;
  return {
    ...session,
    ...patch,
    progression: [],
    perChordShapeOverrides: {},
    activeChordToneChords: [],
    cagedPositionIndex: defaultPosition(pitchClass(key), quality),
  };
}

export function sessionReducer(state: Session, action: SessionAction): Session {
  switch (action.type) {
    case 'setKey':
      return restart(state, { key: action.key });

    case 'setQuality': {
      if (action.quality === state.quality) return state;
      // Quality changes the diatonic set, so the progression restarts — but the tonic is
      // held: switching major ⇄ minor is a parallel-key flip, not a jump to the relative.
      // Re-spell it so the held pitch class stays a selectable key.
      return restart(state, {
        quality: action.quality,
        key: tonicFor(pitchClass(state.key), action.quality),
      });
    }

    case 'setLabelStyle':
      return { ...state, labelStyle: action.labelStyle };

    case 'appendChord':
      return { ...state, progression: [...state.progression, action.chord] };

    case 'removeChord': {
      if (!state.progression[action.slot]) return state;
      return {
        ...state,
        progression: state.progression.filter((_, i) => i !== action.slot),
        perChordShapeOverrides: overridesAfterRemove(
          state.perChordShapeOverrides,
          action.slot,
        ),
        activeChordToneChords: highlightsAfterRemove(
          state.activeChordToneChords,
          action.slot,
        ),
      };
    }

    case 'moveChord': {
      const target = action.slot + action.delta;
      if (target < 0 || target >= state.progression.length) return state;
      const progression = [...state.progression];
      [progression[action.slot], progression[target]] = [
        progression[target],
        progression[action.slot],
      ];
      return {
        ...state,
        progression,
        perChordShapeOverrides: overridesAfterSwap(
          state.perChordShapeOverrides,
          action.slot,
          target,
        ),
        activeChordToneChords: highlightsAfterSwap(
          state.activeChordToneChords,
          action.slot,
          target,
        ),
      };
    }

    case 'stepPosition':
      return {
        ...state,
        cagedPositionIndex: stepCagedPosition(
          state.cagedPositionIndex,
          action.delta,
          pitchClass(state.key),
          state.quality,
        ),
      };

    case 'nudgeChord': {
      const chord = state.progression[action.slot];
      if (!chord) return state;
      // Work from the absolute index of the grip on screen, so a nudge always moves one
      // step from what is shown — never banking dead offset past the ends of the list.
      const { candidates, autoIndex, index } = gripChoices(
        chord,
        pitchClass(state.key),
        state.quality,
        state.cagedPositionIndex,
        state.perChordShapeOverrides[action.slot] ?? 0,
      );
      const nextIndex = index + action.delta;
      if (nextIndex < 0 || nextIndex >= candidates.length) return state;
      const perChordShapeOverrides = { ...state.perChordShapeOverrides };
      if (nextIndex === autoIndex) delete perChordShapeOverrides[action.slot];
      else perChordShapeOverrides[action.slot] = nextIndex - autoIndex;
      return { ...state, perChordShapeOverrides };
    }

    case 'togglePentatonicFilter': {
      const active = state.pentatonicFilters.includes(action.filter);
      return {
        ...state,
        pentatonicFilters: active
          ? state.pentatonicFilters.filter((f) => f !== action.filter)
          : [...state.pentatonicFilters, action.filter],
      };
    }

    case 'toggleChordToneHighlight': {
      if (!state.progression[action.slot]) return state;
      const active = state.activeChordToneChords.includes(action.slot);
      return {
        ...state,
        activeChordToneChords: active
          ? state.activeChordToneChords.filter((s) => s !== action.slot)
          : [...state.activeChordToneChords, action.slot],
      };
    }

    default:
      return state;
  }
}
