import { describe, expect, it } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { SoloNeck } from './SoloNeck';
import { LABELS } from '../../content/pages';
import { noteX, stringY } from '../Fretboard/geometry';
import { BOARD_FRETS, MAJOR_KEYS, cellKey, diagonalExtension, landmarkBox } from '../../theory';
import type { SoloHighlight } from '../../session';
import { renderWithSession } from '../../test/renderWithSession';

const DOTS = '[data-testid^="position-"]';

function render(key = 'C') {
  return renderWithSession(<SoloNeck />, { key });
}

function press(container: HTMLElement, highlight: SoloHighlight) {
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
  it('starts with two shaded areas and their roots only', () => {
    const { container } = render();
    expect(count(container, 'fret-zone')).toBe(2);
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

  it('has its heading and a legend naming both roots', () => {
    const { getByRole, getByTestId } = render();
    expect(getByRole('heading', { level: 2 })).toHaveProperty('textContent', LABELS.solo);
    expect(getByTestId('solo-legend')).toHaveTextContent('C');
    expect(getByTestId('solo-legend')).toHaveTextContent('Am');
  });

  it('describes the key and both areas to screen readers', () => {
    const { getByRole } = render();
    expect(getByRole('img')).toHaveAccessibleName(
      'Solo neck in C / Am: shape 1 at frets 5 to 8, shape 4 at frets 12 to 15',
    );
  });

  it('offers four unpressed toggles', () => {
    const { getAllByRole } = render();
    const buttons = getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual([
      'Shape 1',
      'Shape 4',
      'Diagonal 1',
      'Diagonal 4',
    ]);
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

  it.each([
    { highlight: 'diagonal1', shapes: [1] },
    { highlight: 'diagonal4', shapes: [4] },
  ] as const)(
    'draws the area roots and only its own run for $highlight',
    ({ highlight, shapes }) => {
      for (const key of MAJOR_KEYS) {
        const { container, unmount } = render(key);
        press(container, highlight);
        const areaRoots = [...landmarkBox(key, 1), ...landmarkBox(key, 4)].filter((t) => t.root);
        const run = shapes.flatMap((shape) => diagonalExtension(key, shape));
        const cells = [...new Set([...areaRoots, ...run].map(cellKey))];
        expect(drawnCells(container).sort(), key).toEqual(cells.sort());
        // Roots on the run are styled as roots, inside the areas or not.
        const plain = new Set(run.filter((t) => t.root === null).map(cellKey));
        expect(count(container, 'position-dot'), key).toBe(plain.size);
        unmount();
      }
    },
  );

  it('never draws a cell twice with everything on', () => {
    const { container } = render();
    press(container, 'shape1');
    press(container, 'shape4');
    press(container, 'diagonal1');
    press(container, 'diagonal4');
    const drawn = drawnCells(container);
    expect(new Set(drawn).size).toBe(drawn.length);
  });

  it('returns to the default once each toggle is turned off, with no dot labels', () => {
    const { container } = render();
    for (const highlight of ['shape1', 'shape4', 'diagonal1', 'diagonal4'] as const) {
      press(container, highlight);
      for (const dot of container.querySelectorAll(DOTS)) {
        expect(dot.parentElement!.querySelector('text')).toBeNull();
      }
      press(container, highlight);
      expect(counts(container)).toEqual(DEFAULT);
    }
  });
});
