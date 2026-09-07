import { describe, expect, it } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { PentatonicBoard } from './PentatonicBoard';
import {
  chordToneNeckPositions,
  diagonalExtension,
  landmarkBox,
  pentatonicBoard,
} from '../../theory';
import { chordColor } from '../../display';
import type { Chord } from '../../session';
import { renderWithSession } from '../../test/renderWithSession';

const AM = { key: 'A', quality: 'minor' } as const;

const I_V_vi_IV: Chord[] = [
  { root: 'C', quality: 'major', number: 1 },
  { root: 'G', quality: 'major', number: 5 },
  { root: 'A', quality: 'minor', number: 6 },
  { root: 'F', quality: 'major', number: 4 },
];

/** Count of distinct string/fret cells across the given tone sets. */
function cells(...sets: { string: number; fret: number }[][]): number {
  return new Set(sets.flat().map((t) => `${t.string}:${t.fret}`)).size;
}

const CHORD_TONE = '[data-testid="position-chord-tone"]';
const CHORD_TONE_OUTLINE = '[data-testid="position-chord-tone-outline"]';

const DOT = '[data-testid="position-dot"], [data-testid="position-root"]';

/** The always-on faint wash — every dot inside the low-opacity overlay group. */
function faintDots(container: HTMLElement): number {
  const overlay = container.querySelector('g[opacity="0.28"]');
  return overlay ? overlay.querySelectorAll(DOT).length : 0;
}

/** The emphasised full dots — everything else. */
function fullDots(container: HTMLElement): number {
  return container.querySelectorAll(DOT).length - faintDots(container);
}

describe('<PentatonicBoard>', () => {
  it('renders one full-neck fretboard', () => {
    const { container } = renderWithSession(<PentatonicBoard />, AM);
    const board = container.querySelector('[data-testid="fretboard"]');
    expect(board?.getAttribute('aria-label')).toBe('Fretboard, frets 0 to 15');
  });

  it('always draws the whole scale as a faint wash, nothing emphasised by default', () => {
    const { container } = renderWithSession(<PentatonicBoard />, AM);
    expect(faintDots(container)).toBe(pentatonicBoard('A', 'minor').length);
    expect(fullDots(container)).toBe(0);
  });

  it('lifts a selected box out as full dots on top of the wash', () => {
    const { container } = renderWithSession(<PentatonicBoard />, {
      ...AM,
      pentatonicFilters: ['box1'],
    });
    expect(faintDots(container)).toBe(pentatonicBoard('A', 'minor').length);
    expect(fullDots(container)).toBe(cells(landmarkBox('A', 'minor', 1)));
  });

  it('stacks selected subsets additively', () => {
    const { container } = renderWithSession(<PentatonicBoard />, {
      ...AM,
      pentatonicFilters: ['box1', 'box4', 'box1Diagonal', 'box4Diagonal'],
    });
    expect(fullDots(container)).toBe(
      cells(
        landmarkBox('A', 'minor', 1),
        landmarkBox('A', 'minor', 4),
        diagonalExtension('A', 'minor', 1),
        diagonalExtension('A', 'minor', 4),
      ),
    );
  });

  it('adds a subset when its filter button is switched on', () => {
    const { container } = renderWithSession(<PentatonicBoard />, AM);
    const box1 = container.querySelector('[data-testid="filter-box1"]') as HTMLElement;
    expect(box1.getAttribute('aria-pressed')).toBe('false');
    expect(fullDots(container)).toBe(0);

    fireEvent.click(box1);

    expect(box1.getAttribute('aria-pressed')).toBe('true');
    expect(fullDots(container)).toBe(cells(landmarkBox('A', 'minor', 1)));
  });

  it('drops a subset when its filter button is switched off', () => {
    const { container } = renderWithSession(<PentatonicBoard />, {
      ...AM,
      pentatonicFilters: ['box1', 'box4'],
    });
    const box1 = container.querySelector('[data-testid="filter-box1"]') as HTMLElement;

    fireEvent.click(box1);

    expect(box1.getAttribute('aria-pressed')).toBe('false');
    expect(fullDots(container)).toBe(cells(landmarkBox('A', 'minor', 4)));
  });

  it('shows no scale-degree labels on lifted dots', () => {
    const { container } = renderWithSession(<PentatonicBoard />, {
      ...AM,
      pentatonicFilters: ['box1', 'box4'],
    });
    expect(fullDots(container)).toBeGreaterThan(0);
    // Dot labels are the only white text the Fretboard draws; string labels use #555.
    expect(container.querySelectorAll('text[fill="white"]').length).toBe(0);
  });

  it('draws the resting scale in a neutral colour, not chord 1s', () => {
    const { container } = renderWithSession(<PentatonicBoard />, {
      ...AM,
      pentatonicFilters: ['box1'],
    });
    const dot = container.querySelector(DOT);
    expect(dot?.getAttribute('fill')).not.toBe(chordColor(0));
  });

  describe('global chord-tone degree highlights', () => {
    const cMajor = { key: 'C', quality: 'major' } as const;
    /** Positions of `role` across every progression chord, split by whether they're in scale. */
    const inDeg = (role: 'root' | 'third' | 'fifth') =>
      I_V_vi_IV.map((chord) =>
        chordToneNeckPositions('C', 'major', chord).filter((p) => p.role === role && p.inScale),
      );
    const offDeg = (role: 'root' | 'third' | 'fifth') =>
      I_V_vi_IV.map((chord) =>
        chordToneNeckPositions('C', 'major', chord).filter((p) => p.role === role && !p.inScale),
      );
    const fillsOf = (nodes: Element[]) =>
      new Set(
        nodes.flatMap((m) => [...m.querySelectorAll('circle, path')].map((n) => n.getAttribute('fill'))),
      );

    it('lights every chord tone at the toggled degree, in each chords colour', () => {
      const { container } = renderWithSession(<PentatonicBoard />, {
        ...cMajor,
        progression: I_V_vi_IV,
        chordToneDegrees: ['third'],
      });
      // thirds: I→E (in), V→B (off scale), vi→C (in), IV→A (in)
      expect(container.querySelectorAll(CHORD_TONE)).toHaveLength(cells(...inDeg('third')));
      expect(container.querySelectorAll(CHORD_TONE_OUTLINE)).toHaveLength(cells(...offDeg('third')));

      expect(fillsOf([...container.querySelectorAll(CHORD_TONE)])).toEqual(
        new Set([chordColor(0), chordColor(2), chordColor(3)]),
      );
      const ringStrokes = new Set(
        [...container.querySelectorAll(CHORD_TONE_OUTLINE)].flatMap((m) =>
          [...m.querySelectorAll('circle')].map((c) => c.getAttribute('stroke')),
        ),
      );
      expect(ringStrokes).toEqual(new Set([chordColor(1)]));
    });

    it('composes several degrees, splitting a shared cell into a pie', () => {
      const { container } = renderWithSession(<PentatonicBoard />, {
        ...cMajor,
        progression: I_V_vi_IV,
        chordToneDegrees: ['root', 'fifth'],
      });
      // C is I's root and IV's fifth; G is V's root and I's fifth — both shared cells.
      const markers = [...container.querySelectorAll(CHORD_TONE)];
      expect(markers).toHaveLength(cells(...inDeg('root'), ...inDeg('fifth')));

      const split = markers.filter((m) => m.querySelectorAll('path').length === 2);
      expect(split.length).toBeGreaterThan(0);
      expect(fillsOf(markers).has(chordColor(0))).toBe(true);
      expect(fillsOf(markers).has(chordColor(3))).toBe(true);
    });

    it('leaves the faint wash and box filters alone', () => {
      const base = renderWithSession(<PentatonicBoard />, {
        ...cMajor,
        progression: I_V_vi_IV,
        chordToneDegrees: ['third'],
      });
      expect(faintDots(base.container)).toBe(pentatonicBoard('C', 'major').length);

      const withFilter = renderWithSession(<PentatonicBoard />, {
        ...cMajor,
        progression: I_V_vi_IV,
        chordToneDegrees: ['third'],
        pentatonicFilters: ['box1'],
      });
      expect(withFilter.container.querySelectorAll(CHORD_TONE).length).toBe(
        base.container.querySelectorAll(CHORD_TONE).length,
      );
    });

    it('shows nothing when no degree is toggled or there is no progression', () => {
      const none = renderWithSession(<PentatonicBoard />, { ...cMajor, progression: I_V_vi_IV });
      expect(none.container.querySelectorAll(CHORD_TONE)).toHaveLength(0);
      expect(none.container.querySelectorAll(CHORD_TONE_OUTLINE)).toHaveLength(0);

      const noProg = renderWithSession(<PentatonicBoard />, {
        ...cMajor,
        chordToneDegrees: ['root'],
      });
      expect(noProg.container.querySelectorAll(CHORD_TONE)).toHaveLength(0);
    });

    it('offers Roots / 3rds / 5ths toggles that track and flip the session', () => {
      const { container } = renderWithSession(<PentatonicBoard />, {
        ...cMajor,
        progression: I_V_vi_IV,
        chordToneDegrees: ['third'],
      });
      const btn = (role: string) =>
        container.querySelector(`[data-testid="degree-${role}"]`) as HTMLElement;
      expect(btn('root').getAttribute('aria-pressed')).toBe('false');
      expect(btn('third').getAttribute('aria-pressed')).toBe('true');

      fireEvent.click(btn('root'));
      expect(btn('root').getAttribute('aria-pressed')).toBe('true');
      fireEvent.click(btn('third'));
      expect(btn('third').getAttribute('aria-pressed')).toBe('false');
    });
  });

  it('offers only the four box filters', () => {
    const { container } = renderWithSession(<PentatonicBoard />, AM);
    const buttons = container.querySelectorAll('.pentatonic-board__filters button');
    expect([...buttons].map((b) => b.getAttribute('data-testid'))).toEqual([
      'filter-box1',
      'filter-box4',
      'filter-box1Diagonal',
      'filter-box4Diagonal',
    ]);
  });
});
