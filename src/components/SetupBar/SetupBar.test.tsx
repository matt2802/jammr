import { describe, expect, it } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { SetupBar } from './SetupBar';
import { MAJOR_KEYS, MINOR_KEYS } from '../../theory';
import { useSession } from '../../session';
import { renderWithSession } from '../../test/renderWithSession';

function keySelect(container: HTMLElement): HTMLSelectElement {
  return container.querySelector('[data-testid="key-select"]') as HTMLSelectElement;
}

function Probe() {
  const { session } = useSession();
  return (
    <output data-testid="session-probe">
      {session.key} {session.quality} {session.progression.map((c) => c.root).join(' ')}
    </output>
  );
}

function probeText(container: HTMLElement): string {
  return container.querySelector('[data-testid="session-probe"]')?.textContent ?? '';
}

describe('<SetupBar>', () => {
  it('offers no typed chord entry', () => {
    const { container } = renderWithSession(<SetupBar />);
    expect(container.querySelector('[data-testid="entry-chords"]')).toBeNull();
    expect(container.querySelector('[data-testid="key-select"]')).not.toBeNull();
  });

  it('lists the 12 major keys when the quality is major', () => {
    const { container } = renderWithSession(<SetupBar />);
    const options = keySelect(container).querySelectorAll('option');
    expect(options).toHaveLength(12);
    expect([...options].map((o) => o.value)).toEqual([...MAJOR_KEYS]);
  });

  it('shows the current key as the selected option', () => {
    const { container } = renderWithSession(<SetupBar />, { key: 'Eb' });
    expect(keySelect(container).value).toBe('Eb');
  });

  it('changes the key when a new option is chosen', () => {
    const { container } = renderWithSession(<SetupBar />);
    fireEvent.change(keySelect(container), { target: { value: 'A' } });
    expect(keySelect(container).value).toBe('A');
  });

  it('swaps the key list to the minor keys when quality flips to minor, holding the tonic', () => {
    const { container } = renderWithSession(<SetupBar />, { key: 'C', quality: 'major' });
    fireEvent.click(container.querySelector('[data-testid="quality-minor"]') as HTMLElement);
    const options = keySelect(container).querySelectorAll('option');
    expect([...options].map((o) => o.value)).toEqual([...MINOR_KEYS]);
    expect(keySelect(container).value).toBe('C');
  });

  it('marks the active quality', () => {
    const { container } = renderWithSession(<SetupBar />, { quality: 'minor', key: 'A' });
    expect(
      container.querySelector('[data-testid="quality-minor"]')?.getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      container.querySelector('[data-testid="quality-major"]')?.getAttribute('aria-pressed'),
    ).toBe('false');
  });
});

describe('<SetupBar> — clear', () => {
  function clearButton(container: HTMLElement): HTMLButtonElement {
    return container.querySelector('[data-testid="clear-progression"]') as HTMLButtonElement;
  }

  it('is disabled when the progression is already empty', () => {
    const { container } = renderWithSession(<SetupBar />);
    expect(clearButton(container).disabled).toBe(true);
  });

  it('empties the progression built from the key palette, holding key and quality', () => {
    const { container } = renderWithSession(
      <>
        <SetupBar />
        <Probe />
      </>,
      { key: 'G', quality: 'major', progression: [{ root: 'G', quality: 'major', number: 1 }] },
    );
    expect(clearButton(container).disabled).toBe(false);
    fireEvent.click(clearButton(container));
    expect(probeText(container)).toBe('G major ');
    expect(clearButton(container).disabled).toBe(true);
  });
});
