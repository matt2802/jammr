import { describe, expect, it } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { ChordStrip } from './ChordStrip';
import { chordColor } from '../../display';
import { renderWithSession } from '../../test/renderWithSession';
import type { Chord } from '../../session';

const I_V_vi_IV: Chord[] = [
  { root: 'C', quality: 'major', number: 1 },
  { root: 'G', quality: 'major', number: 5 },
  { root: 'A', quality: 'minor', number: 6 },
  { root: 'F', quality: 'major', number: 4 },
];

function items(container: HTMLElement): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>('[data-testid="chord-strip-item"]')];
}

function baseFrets(container: HTMLElement): number[] {
  return items(container).map((el) => Number(el.getAttribute('data-base-fret')));
}

function labels(container: HTMLElement): (string | null)[] {
  return items(container).map(
    (el) => el.querySelector('[data-testid="chord-label"]')?.textContent ?? null,
  );
}

function names(container: HTMLElement): (string | null)[] {
  return items(container).map(
    (el) => el.querySelector('[data-testid="chord-name"]')?.textContent ?? null,
  );
}

describe('<ChordStrip>', () => {
  it('shows an empty state and no controls with no progression', () => {
    const { container } = renderWithSession(<ChordStrip />);
    expect(container.querySelector('[data-testid="chord-strip-empty"]')).not.toBeNull();
    expect(items(container)).toHaveLength(0);
    expect(container.querySelector('[data-testid="global-up"]')).toBeNull();
  });

  it.each([
    [true, 'Add chords with the picker above.'],
    [false, 'Press Edit chords to add some.'],
  ])('when empty, with editing %s, says how to add chords', (editing, hint) => {
    const { container } = renderWithSession(<ChordStrip />, { editing });
    expect(container.querySelector('[data-testid="chord-strip-empty"]')?.textContent).toBe(hint);
  });

  it('renders one mini fretboard per chord', () => {
    const { container } = renderWithSession(<ChordStrip />, { progression: I_V_vi_IV });
    expect(items(container)).toHaveLength(4);
    expect(container.querySelectorAll('[data-testid="fretboard"]')).toHaveLength(4);
  });

  it('labels each board by slot with both its numeral and its name', () => {
    const { container } = renderWithSession(<ChordStrip />, { progression: I_V_vi_IV });
    expect(labels(container)).toEqual(['I', 'V', 'vi', 'IV']);
    expect(names(container)).toEqual(['C', 'G', 'Am', 'F']);
  });

  it('draws each grip in its slot colour', () => {
    const { container } = renderWithSession(<ChordStrip />, { progression: I_V_vi_IV });
    items(container).forEach((el, slot) => {
      const dot = el.querySelector('[data-testid="position-dot"], [data-testid="position-root"]');
      expect(dot?.getAttribute('fill')).toBe(chordColor(slot));
    });
  });

  it('draws root tones in the root style, labelled 1', () => {
    const { container } = renderWithSession(<ChordStrip />, { progression: I_V_vi_IV });
    const roots = [...container.querySelectorAll('[data-testid="position-root"]')];
    expect(roots.length).toBeGreaterThan(0);
    for (const root of roots) {
      expect(root.parentElement?.querySelector('text')?.textContent).toBe('1');
    }
    // and nothing labelled 1 is drawn as a plain dot
    for (const dot of container.querySelectorAll('[data-testid="position-dot"]')) {
      expect(dot.parentElement?.querySelector('text')?.textContent).not.toBe('1');
    }
  });

  it('keeps the grips clustered on the neck', () => {
    const { container } = renderWithSession(<ChordStrip />, {
      progression: I_V_vi_IV,
      cagedPositionIndex: 0,
    });
    const frets = baseFrets(container);
    expect(Math.max(...frets) - Math.min(...frets)).toBeLessThanOrEqual(2);
  });

  it('moves every grip up the neck together on the global step', () => {
    const { container } = renderWithSession(<ChordStrip />, {
      progression: I_V_vi_IV,
      cagedPositionIndex: 0,
    });
    const before = baseFrets(container);
    fireEvent.click(container.querySelector('[data-testid="global-up"]') as HTMLElement);
    const after = baseFrets(container);
    expect(after.reduce((a, b) => a + b)).toBeGreaterThan(before.reduce((a, b) => a + b));
    after.forEach((f, i) => expect(f).toBeGreaterThanOrEqual(before[i]));

    fireEvent.click(container.querySelector('[data-testid="global-down"]') as HTMLElement);
    expect(baseFrets(container)).toEqual(before);
  });

  it('disables the global controls at the ends of the CAGED ladder', () => {
    const low = renderWithSession(<ChordStrip />, {
      progression: I_V_vi_IV,
      cagedPositionIndex: 0,
    });
    expect(
      low.container.querySelector('[data-testid="global-down"]')?.hasAttribute('disabled'),
    ).toBe(true);
    const high = renderWithSession(<ChordStrip />, {
      progression: I_V_vi_IV,
      cagedPositionIndex: 3,
    });
    expect(
      high.container.querySelector('[data-testid="global-up"]')?.hasAttribute('disabled'),
    ).toBe(true);
  });

  it('nudges one chord without touching the others', () => {
    const { container } = renderWithSession(<ChordStrip />, {
      progression: I_V_vi_IV,
      cagedPositionIndex: 0,
    });
    const before = baseFrets(container);
    const nudgeUp = items(container)[0].querySelector('[data-testid="nudge-up"]') as HTMLElement;
    fireEvent.click(nudgeUp);
    const after = baseFrets(container);
    expect(after[0]).not.toBe(before[0]);
    expect(after[1]).toBe(before[1]);
    expect(after[2]).toBe(before[2]);
    expect(after[3]).toBe(before[3]);
  });

  it('a per-chord override lands one grip on a different shape', () => {
    const { container } = renderWithSession(<ChordStrip />, {
      progression: I_V_vi_IV,
      cagedPositionIndex: 1,
      perChordShapeOverrides: { 2: 1 }, // push the vi chord onto its D-shape
    });
    expect(items(container)[2].getAttribute('data-shape')).toBe('D');
    expect(items(container)[0].getAttribute('data-shape')).toBe('A');
  });

  it('removes a chord from its slot', () => {
    const { container } = renderWithSession(<ChordStrip />, {
      progression: I_V_vi_IV,
      editing: true,
    });
    fireEvent.click(
      items(container)[1].querySelector('[data-testid="remove-chord"]') as HTMLElement,
    );
    expect(labels(container)).toEqual(['I', 'vi', 'IV']);
  });

  it('reorders a chord along the strip', () => {
    const { container } = renderWithSession(<ChordStrip />, {
      progression: I_V_vi_IV,
      editing: true,
    });
    fireEvent.click(items(container)[0].querySelector('[data-testid="move-right"]') as HTMLElement);
    expect(labels(container)).toEqual(['V', 'I', 'vi', 'IV']);
  });

  it('names each card’s buttons by chord and position, so repeats stay distinct', () => {
    const progression: Chord[] = [I_V_vi_IV[2], I_V_vi_IV[2]];
    const { container } = renderWithSession(<ChordStrip />, { progression, editing: true });
    const names = (testId: string) =>
      [...container.querySelectorAll(`[data-testid="${testId}"]`)].map((b) =>
        b.getAttribute('aria-label'),
      );
    expect(names('remove-chord')).toEqual(['Remove chord 1, Am', 'Remove chord 2, Am']);
    expect(names('move-left')).toEqual(['Move chord 1, Am, earlier', 'Move chord 2, Am, earlier']);
    expect(names('move-right')).toEqual(['Move chord 1, Am, later', 'Move chord 2, Am, later']);
    expect(names('nudge-down')).toEqual([
      'Grip down the neck for chord 1, Am',
      'Grip down the neck for chord 2, Am',
    ]);
    expect(names('nudge-up')).toEqual([
      'Grip up the neck for chord 1, Am',
      'Grip up the neck for chord 2, Am',
    ]);
    expect(container.querySelector('[data-testid="remove-chord"]')).toHaveProperty(
      'title',
      'Remove chord',
    );
  });
});
