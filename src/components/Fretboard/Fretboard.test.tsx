import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { Fretboard } from './Fretboard';
import { noteX, stringY } from './geometry';

describe('<Fretboard>', () => {
  it('renders without throwing', () => {
    expect(() => render(<Fretboard fretWindow={[0, 5]} />)).not.toThrow();
  });

  it('renders one string line per tuning string (default EADGBE)', () => {
    const { container } = render(<Fretboard fretWindow={[0, 5]} />);
    expect(container.querySelectorAll('[data-testid="string-line"]')).toHaveLength(6);
  });

  it('renders one fret line per fret in the window, inclusive of both ends', () => {
    const { container } = render(<Fretboard fretWindow={[0, 5]} />);
    // frets 0 (nut) through 5 => 6 wires
    expect(container.querySelectorAll('[data-testid="fret-line"]')).toHaveLength(6);
  });

  it('renders a position dot at the geometry-derived coordinates', () => {
    const window: [number, number] = [0, 5];
    const { container } = render(
      <Fretboard fretWindow={window} positions={[{ string: 2, fret: 3, label: '1' }]} />,
    );
    const dot = container.querySelector('[data-testid="position-dot"]');
    expect(dot).not.toBeNull();
    expect(dot?.getAttribute('cx')).toBe(String(noteX(3, window)));
    expect(dot?.getAttribute('cy')).toBe(String(stringY(2)));
  });

  it('renders a position dot at the geometry-derived coordinates in a different fret window', () => {
    const window: [number, number] = [5, 9];
    const { container } = render(
      <Fretboard fretWindow={window} positions={[{ string: 4, fret: 7, label: '5' }]} />,
    );
    const dot = container.querySelector('[data-testid="position-dot"]');
    expect(dot?.getAttribute('cx')).toBe(String(noteX(7, window)));
    expect(dot?.getAttribute('cy')).toBe(String(stringY(4)));
  });

  it("renders a 'root' variant position distinctly from a plain dot", () => {
    const { container } = render(
      <Fretboard fretWindow={[0, 5]} positions={[{ string: 1, fret: 3, variant: 'root' }]} />,
    );
    expect(container.querySelector('[data-testid="position-root"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="position-dot"]')).toBeNull();
  });

  it('tags the root svg with a stable test id', () => {
    const { container } = render(<Fretboard fretWindow={[0, 5]} />);
    expect(container.querySelector('[data-testid="fretboard"]')).not.toBeNull();
  });

  it('shows a fret-number label when the window does not start at the nut', () => {
    const { container } = render(<Fretboard fretWindow={[5, 9]} />);
    const label = container.querySelector('[data-testid="fret-number"]');
    expect(label).not.toBeNull();
    // window [5, 9] shows playable frets 6..9 — the first space is fret 6.
    expect(label?.textContent).toBe('6fr');
  });

  it('omits the fret-number label when the window starts at the nut', () => {
    const { container } = render(<Fretboard fretWindow={[0, 5]} />);
    expect(container.querySelector('[data-testid="fret-number"]')).toBeNull();
  });

  it('keeps the fret-number label clear of a note dot on the low-E string at the first fret', () => {
    // Root-position E-shape barre: root dot on string 6, first shown fret.
    const { container } = render(
      <Fretboard
        fretWindow={[7, 11]}
        positions={[{ string: 6, fret: 8, variant: 'root', label: '1' }]}
      />,
    );
    const label = container.querySelector('[data-testid="fret-number"]');
    const dot = container.querySelector('[data-testid="position-root"]');
    const dotCx = Number(dot?.getAttribute('cx'));
    const dotR = Number(dot?.getAttribute('r'));
    // Left-aligned in the margin, entirely left of the dot's horizontal extent.
    expect(label?.getAttribute('text-anchor')).toBe('start');
    expect(Number(label?.getAttribute('x'))).toBeLessThan(dotCx - dotR);
  });

  it('renders a multi-colour chord-tone position as a pie of wedges, one per colour', () => {
    const { container } = render(
      <Fretboard
        fretWindow={[0, 5]}
        positions={[{ string: 1, fret: 1, wedges: ['red', 'blue'] }]}
      />,
    );
    const marker = container.querySelector('[data-testid="position-chord-tone"]');
    expect(marker).not.toBeNull();
    const wedges = marker!.querySelectorAll('path');
    expect(wedges).toHaveLength(2);
    expect([...wedges].map((w) => w.getAttribute('fill'))).toEqual(['red', 'blue']);
    expect(container.querySelector('[data-testid="position-dot"]')).toBeNull();
  });

  it('renders a single-colour chord-tone position as one filled circle', () => {
    const { container } = render(
      <Fretboard fretWindow={[0, 5]} positions={[{ string: 1, fret: 1, wedges: ['green'] }]} />,
    );
    const marker = container.querySelector('[data-testid="position-chord-tone"]');
    expect(marker!.querySelectorAll('path')).toHaveLength(0);
    const circle = marker!.querySelector('circle');
    expect(circle?.getAttribute('fill')).toBe('green');
  });

  it('renders an off-scale chord tone as concentric hollow rings, one per colour', () => {
    const { container } = render(
      <Fretboard
        fretWindow={[0, 5]}
        positions={[{ string: 1, fret: 1, rings: ['red', 'blue'] }]}
      />,
    );
    const marker = container.querySelector('[data-testid="position-chord-tone-outline"]');
    expect(marker).not.toBeNull();
    const circles = [...marker!.querySelectorAll('circle')];
    expect(circles).toHaveLength(2);
    expect(circles.every((c) => c.getAttribute('fill') === 'none')).toBe(true);
    expect(circles.map((c) => c.getAttribute('stroke'))).toEqual(['red', 'blue']);
    // outer ring larger than inner
    expect(Number(circles[0].getAttribute('r'))).toBeGreaterThan(
      Number(circles[1].getAttribute('r')),
    );
  });

  it('renders overlay layer positions on top of the base positions', () => {
    const window: [number, number] = [0, 5];
    const { container } = render(
      <Fretboard
        fretWindow={window}
        positions={[{ string: 1, fret: 1 }]}
        overlays={[{ positions: [{ string: 2, fret: 2 }], color: 'blue' }]}
      />,
    );
    expect(container.querySelectorAll('[data-testid="position-dot"]')).toHaveLength(2);
  });
});
