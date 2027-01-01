import { describe, expect, it } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { SoloNeck } from './SoloNeck';
import { noteX, stringY } from '../Fretboard/geometry';
import { BOARD_FRETS, cellKey, diagonalExtension, landmarkBox } from '../../theory';
import { renderWithSession } from '../../test/renderWithSession';

const DOTS = '[data-testid^="position-"]';

function render(key = 'C') {
  return renderWithSession(<SoloNeck />, { key });
}

function press(container: HTMLElement, highlight: 'shape1' | 'shape4' | 'diagonals') {
  fireEvent.click(container.querySelector(`[data-testid="highlight-${highlight}"]`)!);
}

function count(container: HTMLElement, testId: string): number {
  return container.querySelectorAll(`[data-testid="${testId}"]`).length;
}

function counts(container: HTMLElement) {
  return {
    roots: count(container, 'position-root'),
    rings: count(container, 'position-ring'),
    dots: count(container, 'position-dot'),
  };
}

/** The string/fret cell of every circle on the neck, repeats included. */
function drawnCells(container: HTMLElement, selector = DOTS): string[] {
  return [...container.querySelectorAll(selector)].map((circle) => {
    const cx = Number(circle.getAttribute('cx'));
    const cy = Number(circle.getAttribute('cy'));
    const string = [1, 2, 3, 4, 5, 6].find((s) => stringY(s) === cy)!;
    const fret = Array.from({ length: BOARD_FRETS + 1 }, (_, f) => f).find(
      (f) => noteX(f, [0, BOARD_FRETS]) === cx,
    )!;
    return cellKey({ string, fret });
  });
}

const DEFAULT = { roots: 5, rings: 5, dots: 0 };

describe('<SoloNeck>', () => {
  it('starts with two shaded areas, their roots and two arrows only', () => {
    const { container } = render();
    expect(count(container, 'fret-zone')).toBe(2);
    expect(count(container, 'fret-arrow')).toBe(2);
    expect(counts(container)).toEqual(DEFAULT);
  });

  it('draws major roots solid and minor roots ringed', () => {
    const { container } = render();
    const areas = [...landmarkBox('C', 1), ...landmarkBox('C', 4)];
    for (const [root, testId] of [
      ['major', 'position-root'],
      ['minor', 'position-ring'],
    ]) {
      const expected = areas.filter((t) => t.root === root).map(cellKey);
      expect(drawnCells(container, `[data-testid="${testId}"]`).sort()).toEqual(expected.sort());
    }
  });

  it('has a Solo heading and a legend naming both roots', () => {
    const { getByRole, getByTestId } = render();
    expect(getByRole('heading', { level: 2 })).toHaveTextContent('Solo');
    expect(getByTestId('solo-legend')).toHaveTextContent('C');
    expect(getByTestId('solo-legend')).toHaveTextContent('Am');
  });

  it('describes the key and both areas to screen readers', () => {
    const { getByRole } = render();
    expect(getByRole('img')).toHaveAccessibleName(
      'Solo neck in C / Am: shape 1 at frets 5 to 8, shape 4 at frets 12 to 15',
    );
  });

  it('offers three unpressed toggles', () => {
    const { getAllByRole } = render();
    const buttons = getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual(['Shape 1', 'Shape 4', 'Diagonals']);
    for (const button of buttons) expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it.each([
    { pressed: ['shape1'], dots: 6 },
    { pressed: ['shape4'], dots: 8 },
    { pressed: ['shape1', 'shape4'], dots: 14 },
  ] as const)('adds $dots plain dots for $pressed, keeping the roots', ({ pressed, dots }) => {
    const { container, getByTestId } = render();
    for (const highlight of pressed) {
      press(container, highlight);
      expect(getByTestId(`highlight-${highlight}`)).toHaveAttribute('aria-pressed', 'true');
    }
    expect(counts(container)).toEqual({ ...DEFAULT, dots });
  });

  it('draws the area roots and both diagonal runs once each for Diagonals', () => {
    const { container } = render();
    press(container, 'diagonals');
    const areaRoots = [...landmarkBox('C', 1), ...landmarkBox('C', 4)].filter((t) => t.root);
    const runs = [...diagonalExtension('C', 1), ...diagonalExtension('C', 4)];
    const expected = new Set([...areaRoots, ...runs].map(cellKey));
    expect(drawnCells(container).sort()).toEqual([...expected].sort());
    // Roots on the runs outside the areas are styled as roots too.
    expect(count(container, 'position-root') + count(container, 'position-ring')).toBeGreaterThan(
      10,
    );
  });

  it('never draws a cell twice with everything on', () => {
    const { container } = render();
    press(container, 'shape1');
    press(container, 'shape4');
    press(container, 'diagonals');
    const drawn = drawnCells(container);
    expect(new Set(drawn).size).toBe(drawn.length);
  });

  it('returns to the default once each toggle is turned off, with no dot labels', () => {
    const { container } = render();
    for (const highlight of ['shape1', 'shape4', 'diagonals'] as const) {
      press(container, highlight);
      for (const dot of container.querySelectorAll(DOTS)) {
        expect(dot.parentElement!.querySelector('text')).toBeNull();
      }
      press(container, highlight);
      expect(counts(container)).toEqual(DEFAULT);
    }
  });
});
