import { describe, expect, it } from 'vitest';
import { render, within } from '@testing-library/react';
import { LearnPage } from './LearnPage';
import { TOPICS } from '../../content/topics';
import { LABELS } from '../../content/pages';
import { Markdown } from '../../learn/Markdown';
import { renderWithSession } from '../../test/renderWithSession';
import type { Session } from '../../session';

function renderTopic(topic: string, session?: Partial<Session>) {
  return renderWithSession(<LearnPage topic={topic} />, session);
}

describe.each(TOPICS)('<LearnPage> $slug', ({ slug, title, body }) => {
  it('is headed by its title and links every topic, marking this one', () => {
    const { getAllByRole, getByRole } = renderTopic(slug);
    expect(getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual([title]);
    const links = within(getByRole('navigation', { name: 'Learn topics' })).getAllByRole('link');
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual(
      TOPICS.map((t) => [t.title, `#/learn/${t.slug}`]),
    );
    expect(links.filter((a) => a.hasAttribute('aria-current'))).toHaveLength(1);
    expect(getByRole('link', { current: 'page' }).textContent).toBe(title);
  });

  it('shows its entry in the jam’s key', () => {
    const { getByTestId } = renderTopic(slug, { key: 'Eb' });
    const { container } = render(<Markdown text={body} tonic="Eb" />);
    expect(getByTestId('topic-text').innerHTML).toBe(container.innerHTML);
  });

  it('links home, and back to the jam only when there is one', () => {
    const idle = renderTopic(slug);
    const header = within(idle.getByRole('banner'));
    expect(header.getByRole('link', { name: 'jammr' })).toHaveAttribute('href', '#/');
    expect(idle.queryByTestId('back-to-jam')).toBeNull();
    idle.unmount();
    const jamming = renderTopic(slug, { started: true });
    expect(jamming.getByTestId('back-to-jam')).toHaveAttribute('href', '#/jam');
  });
});

it.each(['', 'nope'])('shows the first entry for the address %j', (topic) => {
  const { getByRole } = renderTopic(topic);
  expect(getByRole('heading', { level: 1 }).textContent).toBe(TOPICS[0].title);
});

it('credits the approach the entries are based on', () => {
  const { getByRole } = renderTopic(TOPICS[0].slug);
  expect(getByRole('main').textContent).toContain(LABELS.credit);
});
