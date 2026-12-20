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

function typeProgression(container: HTMLElement, text: string) {
  const input = container.querySelector('[data-testid="progression-input"]') as HTMLInputElement;
  fireEvent.change(input, { target: { value: text } });
  fireEvent.click(container.querySelector('[data-testid="progression-submit"]') as HTMLElement);
}

describe('<SetupBar>', () => {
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

describe('<SetupBar> — entry point', () => {
  it('starts in "key" mode, with no progression field shown', () => {
    const { container } = renderWithSession(<SetupBar />);
    expect(container.querySelector('[data-testid="entry-key"]')?.getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(container.querySelector('[data-testid="progression-input"]')).toBeNull();
  });

  it('shows the progression field, and hides key/quality, after switching to "chords" mode', () => {
    const { container } = renderWithSession(<SetupBar />);
    fireEvent.click(container.querySelector('[data-testid="entry-chords"]') as HTMLElement);
    expect(container.querySelector('[data-testid="progression-input"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="key-select"]')).toBeNull();
    expect(container.querySelector('[data-testid="quality-major"]')).toBeNull();
  });

  it('parses a typed progression, infers the key, and populates the session', () => {
    const { container } = renderWithSession(
      <>
        <SetupBar />
        <Probe />
      </>,
    );
    fireEvent.click(container.querySelector('[data-testid="entry-chords"]') as HTMLElement);
    typeProgression(container, 'Am F C G');
    expect(probeText(container)).toBe('A minor A F C G');
  });

  it('tolerates case and spacing', () => {
    const { container } = renderWithSession(
      <>
        <SetupBar />
        <Probe />
      </>,
    );
    fireEvent.click(container.querySelector('[data-testid="entry-chords"]') as HTMLElement);
    typeProgression(container, '  g   d em c  ');
    expect(probeText(container)).toBe('G major G D E C');
  });

  it('shows an error and does not change the session for unparseable input', () => {
    const { container } = renderWithSession(
      <>
        <SetupBar />
        <Probe />
      </>,
    );
    fireEvent.click(container.querySelector('[data-testid="entry-chords"]') as HTMLElement);
    typeProgression(container, 'Am Xyz');
    expect(container.querySelector('[data-testid="progression-error"]')?.textContent).toMatch(
      /Xyz/,
    );
    expect(probeText(container)).toBe('C major ');
  });

  it('shows an error and does not change the session for a diminished chord', () => {
    const { container } = renderWithSession(
      <>
        <SetupBar />
        <Probe />
      </>,
    );
    fireEvent.click(container.querySelector('[data-testid="entry-chords"]') as HTMLElement);
    typeProgression(container, 'Bdim F C G');
    expect(container.querySelector('[data-testid="progression-error"]')?.textContent).toMatch(
      /[Dd]iminished/,
    );
    expect(probeText(container)).toBe('C major ');
  });

  it('shows the best-guess key selected among the candidate chips, with the relative major as an alternative', () => {
    const { container } = renderWithSession(
      <>
        <SetupBar />
        <Probe />
      </>,
    );
    fireEvent.click(container.querySelector('[data-testid="entry-chords"]') as HTMLElement);
    typeProgression(container, 'Am F C G');
    expect(probeText(container)).toBe('A minor A F C G');

    const candidates = container.querySelectorAll('[data-testid^="key-candidate-"]');
    expect(candidates.length).toBeGreaterThan(1);
    expect(candidates[0].getAttribute('aria-pressed')).toBe('true');
    expect(candidates[0].textContent).toBe('Am');
    expect([...candidates].some((c) => c.textContent === 'C')).toBe(true);

    fireEvent.click(container.querySelector('[data-testid="key-candidate-1"]') as HTMLElement);
    expect(probeText(container)).toBe('C major A F C G');
  });

  it('shows candidate chips even when no key fits perfectly, and picking one updates the key', () => {
    const { container } = renderWithSession(
      <>
        <SetupBar />
        <Probe />
      </>,
    );
    fireEvent.click(container.querySelector('[data-testid="entry-chords"]') as HTMLElement);
    typeProgression(container, 'C F#');
    const candidates = container.querySelectorAll('[data-testid^="key-candidate-"]');
    expect(candidates.length).toBeGreaterThan(1);

    const before = probeText(container);
    fireEvent.click(candidates[1] as HTMLElement);
    expect(probeText(container)).not.toBe(before);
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

  it('clears a typed progression, its candidate chips, and any error, back to the empty state', () => {
    const { container } = renderWithSession(
      <>
        <SetupBar />
        <Probe />
      </>,
    );
    fireEvent.click(container.querySelector('[data-testid="entry-chords"]') as HTMLElement);
    typeProgression(container, 'Am F C G');
    expect(probeText(container)).toBe('A minor A F C G');
    expect(container.querySelectorAll('[data-testid^="key-candidate-"]').length).toBeGreaterThan(0);

    fireEvent.click(clearButton(container));
    // Clearing empties the progression but holds the key it inferred (A minor).
    expect(probeText(container)).toBe('A minor ');
    expect(container.querySelector('[data-testid="key-candidate-0"]')).toBeNull();
    expect(
      (container.querySelector('[data-testid="progression-input"]') as HTMLInputElement).value,
    ).toBe('');
  });
});
