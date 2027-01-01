import { describe, expect, it } from 'vitest';
import { fireEvent } from '@testing-library/react';
import { KeyPicker } from './KeyPicker';
import { LABELS } from '../../content/pages';
import { MAJOR_KEYS } from '../../theory';
import { renderWithSession } from '../../test/renderWithSession';

function keySelect(container: HTMLElement): HTMLSelectElement {
  return container.querySelector('[data-testid="key-select"]') as HTMLSelectElement;
}

describe('<KeyPicker>', () => {
  it('lists the 12 major keys, each paired with its relative minor', () => {
    const { container } = renderWithSession(<KeyPicker />);
    const options = keySelect(container).querySelectorAll('option');
    expect(options).toHaveLength(12);
    expect([...options].map((o) => o.value)).toEqual([...MAJOR_KEYS]);
    expect(options[0].textContent).toBe('C / Am');
  });

  it('is labelled', () => {
    const { getByLabelText, container } = renderWithSession(<KeyPicker />);
    expect(getByLabelText(LABELS.key)).toBe(keySelect(container));
  });

  it('shows the current key as the selected option', () => {
    const { container } = renderWithSession(<KeyPicker />, { key: 'Eb' });
    expect(keySelect(container).value).toBe('Eb');
  });

  it('changes the key when a new option is chosen', () => {
    const { container } = renderWithSession(<KeyPicker />);
    fireEvent.change(keySelect(container), { target: { value: 'G' } });
    expect(keySelect(container).selectedOptions[0].textContent).toBe('G / Em');
  });
});
