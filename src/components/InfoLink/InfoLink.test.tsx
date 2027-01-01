import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { InfoLink } from '.';
import { TOPICS } from '../../content/topics';

it('links to an entry by its title', () => {
  const { slug, title } = TOPICS[0];
  render(<InfoLink topic={slug} />);
  expect(screen.getByRole('link')).toHaveAttribute('href', `#/learn/${slug}`);
  expect(screen.getByRole('link')).toHaveAttribute('aria-label', `Learn about ${title}`);
});

it('names the entry it cannot find', () => {
  expect(() => render(<InfoLink topic="nope" />)).toThrow(/content\/learn\/nope\.md/);
});
