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

  it('toggles the label style between numerals and names', () => {
    const { container } = renderWithSession(<SetupBar />);
    const numbers = container.querySelector('[data-testid="label-number"]') as HTMLElement;
    const names = container.querySelector('[data-testid="label-name"]') as HTMLElement;
    expect(numbers.getAttribute('aria-pressed')).toBe('true');
    expect(names.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(names);
    expect(numbers.getAttribute('aria-pressed')).toBe('false');
    expect(names.getAttribute('aria-pressed')).toBe('true');
  });
});

describe('<SetupBar> — entry point', () => {
  it('starts in "start from key" mode, with no progression field shown', () => {
    const { container } = renderWithSession(<SetupBar />);
    expect(container.querySelector('[data-testid="entry-key"]')?.getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(container.querySelector('[data-testid="progression-input"]')).toBeNull();
  });

  it('shows the progression field after switching to "start from progression"', () => {
    const { container } = renderWithSession(<SetupBar />);
    fireEvent.click(container.querySelector('[data-testid="entry-progression"]') as HTMLElement);
    expect(container.querySelector('[data-testid="progression-input"]')).not.toBeNull();
  });

  it('parses a typed progression, infers the key, and populates the session', () => {
    const { container } = renderWithSession(
      <>
        <SetupBar />
        <Probe />
      </>,
    );
    fireEvent.click(container.querySelector('[data-testid="entry-progression"]') as HTMLElement);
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
    fireEvent.click(container.querySelector('[data-testid="entry-progression"]') as HTMLElement);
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
    fireEvent.click(container.querySelector('[data-testid="entry-progression"]') as HTMLElement);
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
    fireEvent.click(container.querySelector('[data-testid="entry-progression"]') as HTMLElement);
    typeProgression(container, 'Bdim F C G');
    expect(container.querySelector('[data-testid="progression-error"]')?.textContent).toMatch(
      /[Dd]iminished/,
    );
    expect(probeText(container)).toBe('C major ');
  });

  it('shows a "not right" note with the tied relative major for a fully diatonic progression', () => {
    const { container } = renderWithSession(
      <>
        <SetupBar />
        <Probe />
      </>,
    );
    fireEvent.click(container.querySelector('[data-testid="entry-progression"]') as HTMLElement);
    typeProgression(container, 'Am F C G');
    expect(probeText(container)).toBe('A minor A F C G');

    const note = container.querySelector('[data-testid="progression-note"]');
    expect(note).not.toBeNull();
    expect(note?.textContent).toMatch(/C major/);

    fireEvent.click(container.querySelector('[data-testid="progression-alt-0"]') as HTMLElement);
    expect(probeText(container)).toBe('C major A F C G');
  });

  it('shows a "not right" note with alternatives when no key fits perfectly, and picking one updates the key', () => {
    const { container } = renderWithSession(
      <>
        <SetupBar />
        <Probe />
      </>,
    );
    fireEvent.click(container.querySelector('[data-testid="entry-progression"]') as HTMLElement);
    typeProgression(container, 'C F#');
    expect(container.querySelector('[data-testid="progression-note"]')).not.toBeNull();

    const before = probeText(container);
    const alternative = container.querySelector(
      '[data-testid^="progression-alt-"]',
    ) as HTMLElement;
    expect(alternative).not.toBeNull();
    fireEvent.click(alternative);
    expect(probeText(container)).not.toBe(before);
  });
});
