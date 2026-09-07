import { describe, expect, it } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { ChordPalette } from './ChordPalette';
import { useSession } from '../../session';
import { renderWithSession } from '../../test/renderWithSession';

function Probe() {
  const { session } = useSession();
  return <output data-testid="progression">{session.progression.map((c) => c.root).join(' ')}</output>;
}

function progression(container: HTMLElement): string {
  return container.querySelector('[data-testid="progression"]')?.textContent ?? '';
}

describe('<ChordPalette>', () => {
  it('shows the six non-diminished diatonic chords of the current key', () => {
    const { container } = renderWithSession(<ChordPalette />);
    const buttons = container.querySelectorAll('[data-testid^="palette-chord-"]');
    expect(buttons).toHaveLength(6);
  });

  it('labels chords by name — C major, no diminished vii', () => {
    const { container } = renderWithSession(<ChordPalette />, { labelStyle: 'name' });
    const labels = [...container.querySelectorAll('[data-testid^="palette-chord-"]')].map(
      (b) => b.textContent,
    );
    expect(labels).toEqual(['C', 'Dm', 'Em', 'F', 'G', 'Am']);
  });

  it('labels chords by numeral — C major, cased by quality', () => {
    const { container } = renderWithSession(<ChordPalette />, { labelStyle: 'number' });
    const labels = [...container.querySelectorAll('[data-testid^="palette-chord-"]')].map(
      (b) => b.textContent,
    );
    expect(labels).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi']);
  });

  it('appends the tapped chord to the progression', () => {
    const { container } = renderWithSession(
      <>
        <ChordPalette />
        <Probe />
      </>,
    );
    fireEvent.click(container.querySelector('[data-testid="palette-chord-5"]') as HTMLElement);
    fireEvent.click(container.querySelector('[data-testid="palette-chord-6"]') as HTMLElement);
    expect(progression(container)).toBe('G A');
  });

  it('reflects the key — A minor diatonic chords, no diminished ii', () => {
    const { container } = renderWithSession(<ChordPalette />, {
      key: 'A',
      quality: 'minor',
      labelStyle: 'name',
    });
    const labels = [...container.querySelectorAll('[data-testid^="palette-chord-"]')].map(
      (b) => b.textContent,
    );
    expect(labels).toEqual(['Am', 'C', 'Dm', 'Em', 'F', 'G']);
  });
});
