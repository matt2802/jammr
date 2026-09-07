import { describe, expect, it } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import App from './App';

function baseFrets(container: HTMLElement): number[] {
  return [...container.querySelectorAll('[data-testid="chord-strip-item"]')].map((el) =>
    Number(el.getAttribute('data-base-fret')),
  );
}

describe('<App> — start from key', () => {
  it('builds C major I–V–vi–IV and controls the grips end to end', () => {
    const { container } = render(<App />);

    for (const number of [1, 5, 6, 4]) {
      fireEvent.click(container.querySelector(`[data-testid="palette-chord-${number}"]`)!);
    }

    const items = () => container.querySelectorAll('[data-testid="chord-strip-item"]');
    expect(items()).toHaveLength(4);
    const strip = container.querySelector('[data-testid="chord-strip"]')!;
    expect(strip.querySelectorAll('[data-testid="fretboard"]')).toHaveLength(4);

    // playable grips near each other on the neck
    const start = baseFrets(container);
    expect(Math.max(...start) - Math.min(...start)).toBeLessThanOrEqual(2);

    // global step moves every grip up the neck together
    fireEvent.click(container.querySelector('[data-testid="global-up"]')!);
    const stepped = baseFrets(container);
    expect(stepped.reduce((a, b) => a + b)).toBeGreaterThan(start.reduce((a, b) => a + b));

    // per-chord nudge changes only that chord
    const beforeNudge = baseFrets(container);
    fireEvent.click(items()[2].querySelector('[data-testid="nudge-up"]')!);
    const afterNudge = baseFrets(container);
    expect(afterNudge[2]).not.toBe(beforeNudge[2]);
    expect(afterNudge.filter((f, i) => f !== beforeNudge[i])).toHaveLength(1);
  });

  it('shows the full-neck pentatonic board with its box filters', () => {
    const { container } = render(<App />);
    const board = container.querySelector('[data-testid="pentatonic-board"]')!;
    expect(board.querySelector('[data-testid="fretboard"]')?.getAttribute('aria-label')).toBe(
      'Fretboard, frets 0 to 15',
    );
    // Opens on the faint full-scale wash — no box lifted out yet.
    expect(
      board.querySelector('[data-testid="filter-box1Diagonal"]')?.getAttribute('aria-pressed'),
    ).toBe('false');
    expect(
      board.querySelector('[data-testid="filter-box4Diagonal"]')?.getAttribute('aria-pressed'),
    ).toBe('false');

    fireEvent.click(board.querySelector('[data-testid="filter-box1Diagonal"]')!);
    expect(
      board.querySelector('[data-testid="filter-box1Diagonal"]')?.getAttribute('aria-pressed'),
    ).toBe('true');
  });
});
