import { describe, expect, it } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { SetupBar } from './SetupBar';
import { MAJOR_KEYS, MINOR_KEYS } from '../../theory';
import { renderWithSession } from '../../test/renderWithSession';

function keySelect(container: HTMLElement): HTMLSelectElement {
  return container.querySelector('[data-testid="key-select"]') as HTMLSelectElement;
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
