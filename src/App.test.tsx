import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';
import { fixtureDiagrams } from './fixtures/diagrams';

describe('<App>', () => {
  it('renders a heading for every fixture diagram', () => {
    render(<App />);
    for (const { title } of fixtureDiagrams) {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    }
  });
});
