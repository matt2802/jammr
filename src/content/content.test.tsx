import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { TOPICS, parseTopics } from './topics';
import { Markdown } from '../learn/Markdown';
import { MAJOR_KEYS } from '../theory';

describe('parseTopics', () => {
  const page = (title: string, order: string | number) =>
    `---\ntitle: ${title}\norder: ${order}\n---\nBody of ${title}`;

  it('sorts by order, then title', () => {
    const topics = parseTopics({
      '../../content/learn/c.md': page('Cee', 10),
      '../../content/learn/b-2.md': page('Bee', 2),
      '../../content/learn/a.md': page('Ay', 2),
    });
    expect(topics.map((t) => t.slug)).toEqual(['a', 'b-2', 'c']);
    expect(topics[1]).toEqual({ slug: 'b-2', title: 'Bee', order: 2, body: 'Body of Bee' });
  });

  it.each([
    ['a missing title', 'a.md', page('', 1), /title/],
    ['a missing order', 'a.md', page('Ay', ''), /order/],
    ['an order that is not a number', 'a.md', page('Ay', 'first'), /order/],
    ['a file name that makes a poor address', 'My Entry.md', page('Ay', 1), /rename/i],
  ])('refuses %s, naming the file', (_, name, text, fix) => {
    const parse = () => parseTopics({ [`../../content/learn/${name}`]: text });
    expect(parse).toThrow(`content/learn/${name}: `);
    expect(parse).toThrow(fix);
  });

  it('needs at least one entry', () => {
    expect(() => parseTopics({})).toThrow(/content\/learn.*at least one/);
  });
});

/** Renders content in every key. Anything wrong in it throws here, or fails one of the checks. */
function expectGoodContent(body: string) {
  for (const key of MAJOR_KEYS) {
    const { container, unmount } = render(<Markdown text={body} tonic={key} />);
    expect(container.textContent, 'a placeholder was not filled').not.toContain('{{');
    expect(container.textContent, 'a link is not written [words](file-name.md)').not.toContain(
      '](',
    );
    for (const link of container.querySelectorAll('a')) {
      expect(link.getAttribute('href')).toMatch(/^#\//);
    }
    unmount();
  }
}

it.each(TOPICS.map((t) => [t.slug, t.body]))('content/learn/%s.md has no mistakes', (_, body) => {
  expectGoodContent(body);
});
