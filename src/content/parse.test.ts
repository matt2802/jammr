import { describe, expect, it } from 'vitest';
import { parsePage, parseProgressions, pickFields } from './parse';

describe('parsePage', () => {
  it('reads the fields and body, with Windows line endings and quotes', () => {
    expect(
      parsePage('a.md', '---\r\ntitle: "One: two"\r\norder: 2\r\n---\r\nHi\r\n'),
    ).toEqual({ fields: { title: 'One: two', order: '2' }, body: 'Hi' });
  });

  it.each(['Hi', '---\ntitle: One\nHi', '---\ntitle One\n---\nHi'])('refuses %j', (text) => {
    expect(() => parsePage('a.md', text)).toThrow(/a\.md.*---/);
  });

  it('reads a run of spaces as one, as a browser shows it', () => {
    expect(parsePage('a.md', '---\ntitle: One  two\n---').fields).toEqual({ title: 'One two' });
  });

  it('refuses a field entered twice, naming it', () => {
    expect(() => parsePage('a.md', '---\ntitle: One\ntitle: Two\n---')).toThrow(
      /a\.md: "title" is there twice/,
    );
  });
});

describe('pickFields', () => {
  it('gives the named fields', () => {
    expect(pickFields('x.md', { key: 'Key' }, ['key'])).toEqual({ key: 'Key' });
  });

  it.each<[string, Record<string, string>]>([
    ['missing', {}],
    ['empty', { key: '' }],
  ])('refuses a %s field, naming the file and the field', (_, fields) => {
    expect(() => pickFields('x.md', fields, ['key'])).toThrow(/x\.md.*key/);
  });

  it('refuses a misspelt name, quoting it', () => {
    expect(() => pickFields('x.md', { key: 'Key', kye: 'Key' }, ['key'])).toThrow(/x\.md.*"kye"/);
  });
});

describe('parseProgressions', () => {
  const text = 'Intro text\n## Major\n- 1 5 6 4: With or Without You, U2\n- 1 4\n## Minor\n';

  it.each([
    ['Unix', text],
    ['Windows', text.replaceAll('\n', '\r\n')],
  ])('reads progressions with %s line endings', (_, file) => {
    expect(parseProgressions('p.md', file)).toEqual([
      { numbers: [1, 5, 6, 4], feel: 'major', song: 'With or Without You, U2' },
      { numbers: [1, 4], feel: 'major' },
    ]);
  });

  it.each(['* 1 4', '+ 1 4', '• 1 4', '– 1 4', '— 1 4', '-1 4', '  - 1 4'])('reads %j like "- 1 4"', (line) => {
    expect(parseProgressions('p.md', `## Major\n${line}`)).toEqual([
      { numbers: [1, 4], feel: 'major' },
    ]);
  });

  it.each(['- 1 7', '- 12 4', '- 1,5,6,4', '- : Song', '- 1 4\n- 1 4'])('refuses %j', (lines) => {
    expect(() => parseProgressions('p.md', `## Major\n${lines}`)).toThrow(/p\.md/);
  });

  it('names the line at fault and quotes it', () => {
    expect(() => parseProgressions('p.md', '## Major\r\n- 1 4\r\n- 1 7')).toThrow(
      /p\.md line 3: "- 1 7"/,
    );
  });

  it('needs a heading, spelt right', () => {
    expect(() => parseProgressions('p.md', '- 1 4')).toThrow(/## Major/);
    expect(() => parseProgressions('p.md', '## Major\n- 1 4\n## Minr\n- 6 4')).toThrow(
      /line 4.*## Minor.*spelling/,
    );
  });

  it('needs at least one progression', () => {
    expect(() => parseProgressions('p.md', '## Major')).toThrow(/at least one/);
  });
});
