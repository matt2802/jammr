import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { Fretboard } from './Fretboard';
import { fretLineX, noteX, stringY, viewBox } from './geometry';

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

  it('writes a large fret number, clear of a note dot on the low E string at the first fret', () => {
    // Root-position E-shape barre high up the neck: a two-digit label, and a root beside it.
    const { container } = render(
      <Fretboard
        fretWindow={[12, 17]}
        positions={[{ string: 6, fret: 13, variant: 'root', label: '1' }]}
      />,
    );
    const label = container.querySelector('[data-testid="fret-number"]')!;
    const dot = container.querySelector('[data-testid="position-root"]')!;
    const size = Number(label.getAttribute('font-size'));
    expect(size).toBeGreaterThanOrEqual(18);
    // Left-aligned in the margin; bold characters average under 0.65 of the font size.
    expect(label.getAttribute('text-anchor')).toBe('start');
    const right = Number(label.getAttribute('x')) + label.textContent!.length * size * 0.65;
    expect(right).toBeLessThan(Number(dot.getAttribute('cx')) - 15);
    // Digits stand about 0.75 of the font size above the baseline: clear of the low E letter
    // (15 units, centred on its string), with room left under the baseline.
    const baseline = Number(label.getAttribute('y'));
    expect(baseline - size * 0.75).toBeGreaterThan(stringY(6) + 10);
    expect(baseline).toBeLessThanOrEqual(viewBox([12, 17]).height - 3);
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

  it('draws zones, arrows and ringed roots', () => {
    const w: [number, number] = [0, 15];
    const { container } = render(
      <Fretboard
        fretWindow={w}
        zones={[{ startFret: 5, endFret: 8, label: 'Shape 1' }]}
        arrows={[{ from: { string: 6, fret: 3 }, to: { string: 1, fret: 12 } }]}
        positions={[{ string: 6, fret: 5, variant: 'ring' }]}
      />,
    );
    const zone = container.querySelector('[data-testid="fret-zone"]')!;
    expect(zone.getAttribute('x')).toBe(String(fretLineX(4, w)));
    expect(zone.getAttribute('width')).toBe(String(fretLineX(8, w) - fretLineX(4, w)));
    expect(container.textContent).toContain('Shape 1');
    const arrow = container.querySelector('[data-testid="fret-arrow"]')!;
    expect(arrow.getAttribute('x1')).toBe(String(noteX(3, w)));
    expect(arrow.getAttribute('y2')).toBe(String(stringY(1)));
    expect(container.querySelector('[data-testid="position-ring"]')!.getAttribute('fill')).toBe(
      'white',
    );
  });

  it('layers zones under the strings, and arrows between the strings and the dots', () => {
    const { container } = render(
      <Fretboard
        fretWindow={[0, 15]}
        zones={[{ startFret: 5, endFret: 8, label: 'Shape 1' }]}
        arrows={[{ from: { string: 6, fret: 3 }, to: { string: 1, fret: 12 } }]}
        positions={[{ string: 6, fret: 5 }]}
      />,
    );
    const order = [...container.querySelectorAll('[data-testid]')].map((el) =>
      el.getAttribute('data-testid'),
    );
    expect(order.indexOf('fret-zone')).toBeLessThan(order.indexOf('inlay'));
    expect(order.indexOf('fret-arrow')).toBeGreaterThan(order.lastIndexOf('string-line'));
    expect(order.indexOf('fret-arrow')).toBeLessThan(order.indexOf('position-dot'));
  });

  it('makes headroom above the top string for zone labels only when there are zones', () => {
    const w: [number, number] = [0, 15];
    const { width, height } = viewBox(w);
    const plain = render(<Fretboard fretWindow={w} />);
    expect(plain.container.querySelector('svg')!.getAttribute('viewBox')).toBe(
      `0 0 ${width} ${height}`,
    );

    const zoned = render(
      <Fretboard fretWindow={w} zones={[{ startFret: 5, endFret: 8, label: 'Shape 1' }]} />,
    );
    const [, top, , tall] = zoned.container
      .querySelector('svg')!
      .getAttribute('viewBox')!
      .split(' ')
      .map(Number);
    expect(top).toBeLessThan(0);
    expect(tall).toBe(height - top);
  });

  it('gives each board its own arrowhead marker', () => {
    const arrows = [{ from: { string: 6, fret: 3 }, to: { string: 1, fret: 12 } }];
    const { container } = render(
      <>
        <Fretboard fretWindow={[0, 15]} arrows={arrows} />
        <Fretboard fretWindow={[0, 15]} arrows={arrows} />
      </>,
    );
    const ids = [...container.querySelectorAll('marker')].map((m) => m.id);
    expect(new Set(ids).size).toBe(2);
    const ends = [...container.querySelectorAll('[data-testid="fret-arrow"]')].map((a) =>
      a.getAttribute('marker-end'),
    );
    expect(ends).toEqual(ids.map((id) => `url(#${id})`));
  });

  it('draws dots, roots and ringed roots at one visible size', () => {
    const { container } = render(
      <Fretboard
        fretWindow={[0, 5]}
        positions={[
          { string: 1, fret: 1, color: 'red' },
          { string: 2, fret: 1, color: 'red', variant: 'root' },
          { string: 3, fret: 1, color: 'red', variant: 'ring' },
        ]}
      />,
    );
    const circle = (variant: string) => {
      const el = container.querySelector(`[data-testid="position-${variant}"]`)!;
      return ['r', 'fill', 'stroke', 'stroke-width'].map((name) => el.getAttribute(name));
    };
    expect(circle('dot')).toEqual(['13', 'red', 'none', '0']);
    // The white stroke straddles the edge, leaving 13 units of colour, as on a dot.
    expect(circle('root')).toEqual(['14', 'red', 'white', '2']);
    // A ring's outline ends 13 units out too.
    expect(circle('ring')).toEqual(['12', 'white', 'red', '2']);
  });

  it('writes dot labels at 17 units', () => {
    const { container } = render(
      <Fretboard fretWindow={[0, 5]} positions={[{ string: 1, fret: 1, label: 'b3' }]} />,
    );
    const label = [...container.querySelectorAll('text')].find((t) => t.textContent === 'b3')!;
    expect(label.getAttribute('font-size')).toBe('17');
  });

  it('keeps the string letters clear of open-string dots', () => {
    const w: [number, number] = [0, 5];
    const { container } = render(
      <Fretboard fretWindow={w} positions={[{ string: 1, fret: 0, variant: 'root' }]} />,
    );
    const letters = [...container.querySelectorAll('text[text-anchor="end"]')];
    expect(letters).toHaveLength(6);
    for (const letter of letters) {
      const right = Number(letter.getAttribute('x'));
      // A root reaches 15 units from its centre, stroke included.
      expect(right).toBeLessThan(noteX(0, w) - 15);
      // Room for the letter itself inside the board.
      expect(right).toBeGreaterThanOrEqual(Number(letter.getAttribute('font-size')) * 0.7);
    }
  });

  it('shades zones and stops arrowheads clear of the largest dot', () => {
    const { container } = render(
      <Fretboard
        fretWindow={[0, 15]}
        zones={[{ startFret: 5, endFret: 8, label: 'Shape 1' }]}
        arrows={[{ from: { string: 6, fret: 3 }, to: { string: 1, fret: 12 } }]}
      />,
    );
    const zone = container.querySelector('[data-testid="fret-zone"]')!;
    expect(Number(zone.getAttribute('y'))).toBeLessThanOrEqual(stringY(1) - 15);
    const marker = container.querySelector('marker')!;
    const inset = Number(marker.getAttribute('refX')) - Number(marker.getAttribute('markerWidth'));
    expect(inset).toBeGreaterThanOrEqual(15);
  });
});
