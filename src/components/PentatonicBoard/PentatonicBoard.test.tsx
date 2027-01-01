import { describe, expect, it } from 'vitest';
import { PentatonicBoard } from './PentatonicBoard';
import { landmarkBox, pentatonicBoard } from '../../theory';
import { chordColor } from '../../display';
import { renderWithSession } from '../../test/renderWithSession';

const C_AM = { key: 'C' } as const;

/** Count of distinct string/fret cells across the given tone sets. */
function cells(...sets: { string: number; fret: number }[][]): number {
  return new Set(sets.flat().map((t) => `${t.string}:${t.fret}`)).size;
}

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
  it('has no controls', () => {
    const { container } = renderWithSession(<PentatonicBoard />);
    expect(container.querySelectorAll('button')).toHaveLength(0);
  });

  it('renders one full-neck fretboard', () => {
    const { container } = renderWithSession(<PentatonicBoard />, C_AM);
    const board = container.querySelector('[data-testid="fretboard"]');
    expect(board?.getAttribute('aria-label')).toBe('Fretboard, frets 0 to 15');
  });

  it('always draws the whole scale as a faint wash', () => {
    const { container } = renderWithSession(<PentatonicBoard />, C_AM);
    expect(faintDots(container)).toBe(pentatonicBoard('C').length);
  });

  it('lifts boxes 1 and 4 out as full dots on top of the wash', () => {
    const { container } = renderWithSession(<PentatonicBoard />, C_AM);
    expect(fullDots(container)).toBe(cells(landmarkBox('C', 1), landmarkBox('C', 4)));
  });

  it('gives the root style to the major roots only', () => {
    const { container } = renderWithSession(<PentatonicBoard />, C_AM);
    const roots = [...landmarkBox('C', 1), ...landmarkBox('C', 4)].filter(
      (t) => t.root === 'major',
    );
    expect(container.querySelectorAll('[data-testid="position-root"]')).toHaveLength(cells(roots));
  });

  it('shows no scale-degree labels on lifted dots', () => {
    const { container } = renderWithSession(<PentatonicBoard />, C_AM);
    expect(fullDots(container)).toBeGreaterThan(0);
    // Dot labels are the only white text the Fretboard draws; string labels use #555.
    expect(container.querySelectorAll('text[fill="white"]').length).toBe(0);
  });

  it('draws the resting scale in a neutral colour, not chord 1s', () => {
    const { container } = renderWithSession(<PentatonicBoard />, C_AM);
    const dot = container.querySelector(DOT);
    expect(dot?.getAttribute('fill')).not.toBe(chordColor(0));
  });
});
