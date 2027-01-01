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
  triadsForNumbers,
} from '../theory';
import type { Session, SessionAction } from './types';

export const initialSession: Session = {
  key: 'C',
  progression: [],
  cagedPositionIndex: defaultPosition(pitchClass('C')),
  perChordShapeOverrides: {},
  started: false,
  editing: false,
  soloHighlights: [],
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

/** Put `progression` in `key`: no nudges, back at that key's default position. */
function restart(session: Session, key: string, progression: Session['progression']): Session {
  return {
    ...session,
    key,
    progression,
    perChordShapeOverrides: {},
    cagedPositionIndex: defaultPosition(pitchClass(key)),
  };
}

export function sessionReducer(state: Session, action: SessionAction): Session {
  switch (action.type) {
    case 'setKey': {
      // The numbers stay; the chords move to the new key.
      const numbers = state.progression.map((chord) => chord.number);
      return restart(state, action.key, triadsForNumbers(action.key, numbers));
    }

    case 'appendChord':
      return { ...state, progression: [...state.progression, action.chord] };

    case 'startJam': {
      const { key, numbers } = action.jam;
      return {
        ...restart(state, key, triadsForNumbers(key, numbers)),
        started: true,
        editing: false,
      };
    }

    case 'startCustom':
      return { ...restart(state, state.key, []), started: true, editing: true };

    case 'setEditing':
      return { ...state, editing: action.editing };

    case 'toggleSoloHighlight': {
      const { soloHighlights } = state;
      const { highlight } = action;
      return {
        ...state,
        soloHighlights: soloHighlights.includes(highlight)
          ? soloHighlights.filter((h) => h !== highlight)
          : [...soloHighlights, highlight],
      };
    }

    case 'removeChord': {
      if (!state.progression[action.slot]) return state;
      return {
        ...state,
        progression: state.progression.filter((_, i) => i !== action.slot),
        perChordShapeOverrides: overridesAfterRemove(
          state.perChordShapeOverrides,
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
      };
    }

    case 'stepPosition':
      return {
        ...state,
        cagedPositionIndex: stepCagedPosition(
          state.cagedPositionIndex,
          action.delta,
          pitchClass(state.key),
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

    default:
      return state;
  }
}
