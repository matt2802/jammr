import { describe, expect, it } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { PentatonicBoard } from './PentatonicBoard';
import { diagonalExtension, landmarkBox, pentatonicBoard } from '../../theory';
import type { BoardTone } from '../../theory';
import { renderWithSession } from '../../test/renderWithSession';

const AM = { key: 'A', quality: 'minor' } as const;

/** Count of distinct string/fret cells across the given tone sets. */
function cells(...sets: BoardTone[][]): number {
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
