import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { Markdown } from './Markdown';
import { TOPICS } from '../content/topics';

const { slug } = TOPICS[0];
const show = (text: string) => render(<Markdown text={text} tonic="C" />).container;

describe('<Markdown>', () => {
  it('renders Markdown with its placeholders filled', () => {
    const container = show('## Play {{key}}\n\nSome *words*.');
    expect(container.querySelector('h2')).toHaveTextContent('Play C / Am');
    expect(container.querySelector('p em')).toHaveTextContent('words');
  });

  it.each([
    [`${slug}.md`, `#/learn/${slug}`],
    [`learn/${slug}.md`, `#/learn/${slug}`],
    [`./${slug}.md`, `#/learn/${slug}`],
    ['#/', '#/'],
    ['#/jam', '#/jam'],
  ])('links %s to %s', (written, href) => {
    expect(show(`- a [**link**](${written})`).querySelector('a')).toHaveAttribute('href', href);
  });

  it.each([
    '[x](nope.md)',
    '[x](#/learn/nope)',
    '[x](https://example.com)',
    'https://example.com',
    '![x](x.png)',
    '<img src="x.png">',
    '# Heading',
  ])('refuses %s, quoting it', (text) => {
    // Nothing after the message: marked adds a request to report its own errors.
    expect(() => show(`${text}\n\nMore.`)).toThrow(text);
    expect(() => show(`${text}\n\nMore.`)).not.toThrow(/report/);
  });

  it('draws a visual between the text either side of it', () => {
    const container = show('Before\n{{diagram key-chords}}\nAfter');
    const blocks = [...container.querySelectorAll('p, table')];
    expect(blocks.map((b) => b.tagName)).toEqual(['P', 'TABLE', 'P']);
    expect(blocks[0]).toHaveTextContent('Before');
    expect(blocks[2]).toHaveTextContent('After');
  });

  it('refuses a visual that shares its line, or is misspelt', () => {
    expect(() => show('See {{diagram key-chords}}')).toThrow(/{{diagram key-chords}}.*own line/);
    expect(() => show('{{diagram key-chrods}}')).toThrow(/{{diagram key-chrods}}/);
  });
});
