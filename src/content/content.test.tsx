import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { TOPICS, parseTopics } from './topics';
import { HOME, LABELS, checkInfoLabels } from './pages';
import { fill } from '../learn/fill';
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
    ['an entry in a folder', 'more/a.md', page('Ay', 1), /move the file up into content\/learn/],
    ['a field it has no use for', 'a.md', page('Ay', '1\ncolour: red'), /"colour"/],
  ])('refuses %s, naming the file', (_, name, text, fix) => {
    const parse = () => parseTopics({ [`../../content/learn/${name}`]: text });
    expect(parse).toThrow(`content/learn/${name}: `);
    expect(parse).toThrow(fix);
  });

  it('needs at least one entry', () => {
    expect(() => parseTopics({})).toThrow(/content\/learn.*at least one/);
  });
});

/** `](`, or `] (` before an address. Brackets then a remark, like "[C] (the I chord)", are fine. */
const LINK_AS_TYPED = /(\[?[^[\]\n]*\](\(|\s+\(([^)]*\.md|\s*#\/))[^)]*\)?)/;

/** Throws if a slip was found, quoting its first group and saying how to fix it. */
function refuse(slip: RegExpExecArray | null, fix: string) {
  if (slip) throw new Error(`"${slip[1]}" ${fix}`);
}

/** Renders content in every key. Anything wrong in it throws here, or fails one of the checks. */
function expectGoodContent(body: string) {
  for (const key of MAJOR_KEYS) {
    const { container, unmount } = render(<Markdown text={body} tonic={key} />);
    expect(container.textContent, 'a placeholder was not filled').not.toContain('{{');
    refuse(
      LINK_AS_TYPED.exec(container.textContent),
      'needs to be written [words](file-name.md), with no space between "]" and "(".',
    );
    refuse(
      /(?:^|<p>|<li>)\s*(##[^<\n]*)/m.exec(container.innerHTML),
      'needs a space after the "##" to be a heading.',
    );
    for (const link of container.querySelectorAll('a')) {
      expect(link.getAttribute('href')).toMatch(/^#\//);
    }
    unmount();
  }
}

describe('the check on content', () => {
  it.each([
    ['##Where', '##Where'],
    ['- ##Where', '##Where'],
    ['{{diagram key-chords}}\n##Where', '##Where'],
    ['[x](two words.md)', '[x](two words.md)'],
    ['x](file.md)', 'x](file.md)'],
    ['See [x] (file.md).', '[x] (file.md)'],
    ['[x] (#/jam)', '[x] (#/jam)'],
  ])('refuses %j, quoting the slip', (body, slip) => {
    expect(() => expectGoodContent(body)).toThrow(`"${slip}" needs`);
  });

  it.each(['#jam tonight', 'F## is G', 'Play [C] (the I chord).'])('allows %j', (body) => {
    expectGoodContent(body);
  });
});

it.each([
  ['content/home.md', HOME.body],
  ...TOPICS.map((t) => [`content/learn/${t.slug}.md`, t.body]),
])('%s has no mistakes', (_, body) => {
  expectGoodContent(body);
});

describe('the "i" links in content/labels.md', () => {
  it('each name an entry', () => {
    const slugs = TOPICS.map((t) => t.slug);
    for (const name of ['key-info', 'chords-info', 'solo-info'] as const) {
      expect(slugs).toContain(LABELS[name]);
    }
  });

  it('are refused when they name none, saying which label', () => {
    expect(() => checkInfoLabels({ 'key-info': 'nope' }, ['a'])).toThrow(
      /content\/labels\.md.*"key-info".*content\/learn\/nope\.md/,
    );
  });
});

it('content/labels.md: jam-title can be filled in every key', () => {
  for (const key of MAJOR_KEYS) {
    try {
      fill(LABELS['jam-title'], key);
    } catch (error) {
      throw new Error(`content/labels.md: "jam-title": ${(error as Error).message}`, {
        cause: error,
      });
    }
  }
});

// jammr fills `{{ }}` in jam-title and in the text below a page's fields, and nowhere else.
it.each([
  ...Object.entries(LABELS)
    .filter(([name]) => name !== 'jam-title')
    .map(([name, text]) => ['content/labels.md', name, text]),
  ...(['title', 'tagline', 'learn-heading'] as const).map((name) => [
    'content/home.md',
    name,
    HOME[name],
  ]),
  ...TOPICS.map(({ slug, title }) => [`content/learn/${slug}.md`, 'title', title]),
])('%s: "%s" has no {{ }}, which would show as typed', (file, name, text) => {
  expect(text, `${file}: "${name}" can't use {{ }}. Write the words out instead.`).not.toContain(
    '{{',
  );
});
