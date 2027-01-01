import { describe, expect, it } from 'vitest';
import { within } from '@testing-library/react';
import { LearnPage } from './LearnPage';
import { TOPICS } from '../../learn/topics';
import { chordName } from '../../display';
import {
  MAJOR_KEYS,
  diagonalExtension,
  diatonicTriads,
  interval,
  pitchClass,
  relativeMinor,
  shapesForRoot,
} from '../../theory';
import { OPEN_STRING_PC } from '../../theory/tuning';
import { noteX, stringY } from '../../components/Fretboard/geometry';
import { renderWithSession } from '../../test/renderWithSession';
import { PROGRESSIONS } from '../../session';
import type { Session } from '../../session';

function renderTopic(topic: string, session?: Partial<Session>) {
  return renderWithSession(<LearnPage topic={topic} />, session);
}

/** The prose, block by block, so words in neighbouring blocks don't run together. */
function prose(container: HTMLElement): string {
  const blocks = container.querySelectorAll('[data-testid="topic-text"] :is(h2, p, li)');
  return [...blocks].map((el) => el.textContent).join(' ');
}

describe.each(TOPICS)('<LearnPage> $slug', ({ slug, title }) => {
  it('is headed by its title and links every topic, marking this one', () => {
    const { getAllByRole, getByRole } = renderTopic(slug);
    expect(getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual([title]);
    const links = within(getByRole('navigation', { name: 'Learn topics' })).getAllByRole('link');
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual(
      TOPICS.map((t) => [t.title, `#/learn/${t.slug}`]),
    );
    expect(links.filter((a) => a.hasAttribute('aria-current'))).toHaveLength(1);
    expect(getByRole('link', { current: 'page' })).toHaveTextContent(title);
  });

  it('is 100 to 200 words with at most two visuals in every key', () => {
    for (const key of MAJOR_KEYS) {
      const { container, unmount } = renderTopic(slug, { key });
      const words = prose(container).split(/\s+/).filter(Boolean).length;
      expect(words, key).toBeGreaterThanOrEqual(100);
      expect(words, key).toBeLessThanOrEqual(200);
      const visuals = container.querySelectorAll('[data-testid="fretboard"], table');
      expect(visuals.length, key).toBeLessThanOrEqual(2);
      unmount();
    }
  });

  it('credits the approach, with no links out of the app', () => {
    const { container } = renderTopic(slug);
    expect(container.textContent).toContain('Based on Dustin Hofsess’s approach');
    for (const link of container.querySelectorAll('a')) {
      expect(link.getAttribute('href')).toMatch(/^#\//);
    }
  });

  it('links home, and back to the jam only when there is one', () => {
    const idle = renderTopic(slug);
    expect(idle.getByRole('link', { name: 'jammr' })).toHaveAttribute('href', '#/');
    expect(idle.queryByTestId('back-to-jam')).toBeNull();
    idle.unmount();
    const jamming = renderTopic(slug, { started: true });
    expect(jamming.getByTestId('back-to-jam')).toHaveAttribute('href', '#/jam');
  });

  it('uses C / Am before there is a jam, and no fixed key after that', () => {
    const idle = renderTopic(slug);
    expect(idle.container.textContent).toContain('C / Am');
    idle.unmount();
    const { container } = renderTopic(slug, { key: 'Eb' });
    expect(container.textContent).toContain('Eb / Cm');
    expect(container.textContent).not.toMatch(/C \/ Am/);
  });
});

it('shows the number system for an unknown topic', () => {
  const { getByRole } = renderTopic('nope');
  expect(getByRole('heading', { level: 1 })).toHaveTextContent('The number system');
});

it('shows the six chords of the current key', () => {
  const { getByRole } = renderTopic('number-system', { key: 'G' });
  const cells = within(getByRole('table')).getAllByRole('cell');
  const heads = within(getByRole('table')).getAllByRole('columnheader');
  expect(heads.map((c) => c.textContent)).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi']);
  expect(cells.map((c) => c.textContent)).toEqual(['G', 'Am', 'Bm', 'C', 'D', 'Em']);
});

it('lists every jam progression once, in the current key, with songs', () => {
  const { getAllByRole } = renderTopic('progressions', { key: 'G' });
  const rows = getAllByRole('rowheader').map((head) =>
    [...head.parentElement!.children].map((cell) => cell.textContent),
  );
  expect(rows).toEqual([
    ['I–V–vi–IV', 'G–D–Em–C', 'With or Without You, U2'],
    ['I–vi–IV–V', 'G–Em–C–D', 'Stand by Me, Ben E. King'],
    ['I–IV–V–IV', 'G–C–D–C', 'Wild Thing, The Troggs'],
    ['I–IV–I–V', 'G–C–G–D', 'The Lion Sleeps Tonight, The Tokens'],
    ['I–vi–ii–V', 'G–Em–Am–D', 'This Boy, The Beatles'],
    ['vi–IV–I–V', 'Em–C–G–D', 'Zombie, The Cranberries'],
    ['vi–V–IV–V', 'Em–D–C–D', 'All Along the Watchtower, Bob Dylan'],
    ['vi–I–V–IV', 'Em–G–D–C', 'Counting Stars, OneRepublic'],
  ]);
  expect(rows).toHaveLength(PROGRESSIONS.length);
});

it.each([
  ['number-system', 'table', 'numbered by where', 'Same numbers, any key'],
  ['progressions', 'table', 'I feels like home', 'Home on vi'],
  ['caged-shapes', 'figure', 'several homes', 'Read the dots'],
  ['pentatonic-shapes', 'figure', 'shape 1 covers', 'Major or minor'],
])(
  '%s: puts its first visual between its own text and the next heading',
  (slug, tag, text, next) => {
    const { container } = renderTopic(slug);
    const blocks = [...container.querySelector('[data-testid="topic-text"]')!.children];
    const visual = blocks.findIndex((b) => b.matches(tag) || b.querySelector(tag));
    expect(blocks[visual - 1].textContent).toContain(text);
    expect(blocks[visual + 1].textContent).toBe(next);
  },
);

/** The pitch class sounding at a fret, worked out from the tuning alone. */
const sounding = (string: number, fret: number) => (OPEN_STRING_PC[string - 1] + fret) % 12;

/** Every dot on a diagram as string, fret and label, read back from where it is drawn. */
function dots(board: Element) {
  const firstSpace = board.querySelector('[data-testid="fret-number"]')?.textContent;
  const start = firstSpace ? parseInt(firstSpace) - 1 : 0;
  return [...board.querySelectorAll('circle[data-testid^="position-"]')].map((dot) => {
    const at = (name: string) => Number(dot.getAttribute(name));
    return {
      string: [1, 2, 3, 4, 5, 6].find((s) => stringY(s) === at('cy'))!,
      fret: Array.from({ length: 16 }, (_, f) => f).find(
        (f) => (f > start || (f === 0 && start === 0)) && noteX(f, [start, 15]) === at('cx'),
      )!,
      label: dot.parentElement!.querySelector('text')!.textContent!,
      variant: dot.getAttribute('data-testid')!,
    };
  });
}

const SEMITONES: Record<string, number> = { '1': 0, '2': 2, '3': 4, '5': 7, '6': 9 };

describe.each(MAJOR_KEYS.map((key) => ({ key })))('facts in $key', ({ key }) => {
  const minor = relativeMinor(key);
  const named = (number: number) =>
    chordName(diatonicTriads(key).find((t) => t.number === number)!);

  function expectTrueDots(board: Element) {
    for (const { string, fret, label } of dots(board)) {
      expect(sounding(string, fret), `string ${string} fret ${fret}`).toBe(
        (pitchClass(key) + SEMITONES[label]) % 12,
      );
    }
  }

  it('number system: names real chords, and moves them two frets up', () => {
    const { container } = renderTopic('number-system', { key });
    const text = prose(container);
    expect(text).toContain(`In ${key}, I–V–vi–IV is ${[1, 5, 6, 4].map(named).join('–')}.`);
    expect(text).toContain(`vi–IV–I–V is ${[6, 4, 1, 5].map(named).join('–')}`);
    const [, next, chords] = text.match(/Set Key to (\S+) \/ \S+ and .*? give (\S+)\./)!;
    expect(interval(key, next)).toBe(2);
    const moved = [1, 5, 6, 4].map((n) =>
      chordName(diatonicTriads(next).find((t) => t.number === n)!),
    );
    expect(chords).toBe(moved.join('–'));
  });

  it('CAGED: both shapes are the I chord, rooted where the captions say', () => {
    const { container } = renderTopic('caged-shapes', { key });
    const boards = [...container.querySelectorAll('[data-testid="fretboard"]')];
    const captions = [...container.querySelectorAll('figcaption')].map((c) => c.textContent!);
    expect(boards).toHaveLength(2);
    [
      { shape: 'E', string: 6, strings: [1, 2, 3, 4, 5, 6] },
      { shape: 'A', string: 5, strings: [1, 2, 3, 4, 5] },
    ].forEach(({ shape, string, strings }, i) => {
      const drawn = dots(boards[i]);
      expectTrueDots(boards[i]);
      expect(drawn.map((d) => d.string).sort()).toEqual(strings);
      expect(captions[i]).toContain(`${key} as an ${shape} shape`);
      const root = drawn.find((d) => d.string === string)!;
      expect(root.label).toBe('1');
      // The lowest of its kind: no room for the same shape an octave down.
      expect(root.fret).toBeLessThan(12);
      const open = root.fret === 0;
      expect(captions[i]).toContain(open ? 'open' : `fret ${root.fret},`);
      // The nut is drawn for an open shape.
      if (open) expect(boards[i].querySelector('[data-testid="fret-number"]')).toBeNull();
      // Strings 4, 3 and 2 carry the whole chord.
      const inner = drawn.filter((d) => d.string >= 2 && d.string <= 4).map((d) => d.label);
      expect(inner.sort()).toEqual(['1', '3', '5']);
    });
    // IV as an A shape sits at the fret of I as an E shape.
    const eRoot = dots(boards[0]).find((d) => d.string === 6)!.fret;
    expect(sounding(5, eRoot)).toBe(pitchClass(named(4)));
    expect(prose(container)).toContain(`${named(4)} (IV) is an A shape in the same position`);
  });

  it('pentatonic: fingers, frets and notes are right, and the boxes are whole', () => {
    const { container } = renderTopic('pentatonic-shapes', { key });
    const text = prose(container);
    const boards = [...container.querySelectorAll('[data-testid="fretboard"]')];
    const starts = (
      [
        { shape: 1, string: 6, name: 'low E' },
        { shape: 4, string: 5, name: 'A' },
      ] as const
    ).map(({ shape, string, name }, i) => {
      const [, index, pinky] = text.match(
        new RegExp(
          `[Ss]hape ${shape} covers frets (\\d+) to (\\d+), with its lowest roots on the ${name} string\\.`,
        ),
      )!;
      expect(sounding(string, Number(index))).toBe(pitchClass(minor));
      expect(sounding(string, Number(pinky))).toBe(pitchClass(key));
      expect(Number(pinky) - Number(index)).toBe(3);

      const drawn = dots(boards[i]);
      expectTrueDots(boards[i]);
      expect(drawn).toHaveLength(12);
      for (const s of [1, 2, 3, 4, 5, 6]) {
        expect(drawn.filter((d) => d.string === s)).toHaveLength(2);
      }
      for (const { label, variant } of drawn) {
        const expected = { '1': 'position-root', '6': 'position-ring' }[label] ?? 'position-dot';
        expect(variant).toBe(expected);
      }
      expect(drawn.every((d) => d.fret >= Number(index) && d.fret <= Number(pinky))).toBe(true);

      // The finger rule is claimed for the lowest roots only: both are on the named string, the
      // minor under the index finger and the major under the pinky. It fails on some higher string.
      const roots = (label: string) =>
        drawn.filter((d) => d.label === label).sort((a, b) => b.string - a.string);
      expect(roots('6')[0]).toMatchObject({ string, fret: Number(index) });
      expect(roots('1')[0]).toMatchObject({ string, fret: Number(pinky) });
      expect(roots('1').some((d) => d.fret !== Number(pinky))).toBe(true);
      expect(roots('6').some((d) => d.fret !== Number(index))).toBe(true);
      return { shape, index: Number(index) };
    });

    expect(text).toContain(
      `at those lowest roots your index finger is on ${minor}, the minor root, and your pinky is on ${key}, the major root. Higher strings can put the roots under other fingers`,
    );

    const [lower, upper] = starts.sort((a, b) => a.index - b.index);
    expect(text).toContain(
      `play Diagonal ${lower.shape} from the low strings to the high strings and you reach shape ${upper.shape} at fret ${upper.index} on the high E`,
    );
    // That is the highest note of the lower shape's run.
    const end = { string: 1, fret: upper.index };
    const run = diagonalExtension(key, lower.shape);
    expect(run).toContainEqual(expect.objectContaining(end));
    expect(Math.max(...run.map((t) => t.fret))).toBe(end.fret);
  });

  it('E and A shapes: inner strings hold the whole chord, third and fifth side by side', () => {
    for (const { root, quality } of diatonicTriads(key)) {
      const grips = shapesForRoot(pitchClass(root), quality).filter((g) => 'EA'.includes(g.shape));
      for (const { positions } of grips) {
        const on = (...strings: number[]) =>
          positions.filter((p) => strings.includes(p.string)).map((p) => String(p.degree));
        const third = quality === 'major' ? '3' : 'b3';
        expect(on(2, 3, 4).sort()).toEqual(['1', '5', third].sort());
        const thirdString = positions.find((p) => p.degree === third)!.string;
        expect(on(thirdString - 1, thirdString + 1)).toContain('5');
      }
    }
  });
});
