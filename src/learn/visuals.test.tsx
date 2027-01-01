import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { VISUALS } from './visuals';
import { ProgressionTable } from './ProgressionTable';
import { PROGRESSIONS } from '../content/progressions';
import { MAJOR_KEYS, diatonicTriads, pitchClass, relativeMinor, shapesForRoot } from '../theory';
import { OPEN_STRING_PC } from '../theory/tuning';
import { noteX, stringY } from '../components/Fretboard/geometry';

function renderVisual(name: string, tonic: string) {
  const Visual = VISUALS[name];
  return render(<Visual tonic={tonic} />);
}

function renderFigures(name: string, tonic: string) {
  const { container } = renderVisual(name, tonic);
  return {
    boards: [...container.querySelectorAll('[data-testid="fretboard"]')],
    captions: [...container.querySelectorAll('figcaption')].map((c) => c.textContent!),
  };
}

it('shows the six chords of the key', () => {
  const { getAllByRole } = renderVisual('diagram key-chords', 'G');
  const text = (role: string) => getAllByRole(role).map((cell) => cell.textContent);
  expect(text('columnheader')).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi']);
  expect(text('cell')).toEqual(['G', 'Am', 'Bm', 'C', 'D', 'Em']);
});

describe('progression tables', () => {
  const progressions = [
    { numbers: [1, 5, 6, 4], feel: 'major', song: 'Hello, Goodbye, The Beatles' },
    { numbers: [6, 4], feel: 'minor' },
  ] as const;

  const rows = (container: HTMLElement) =>
    [...container.querySelectorAll('tbody tr')].map((row) =>
      [...row.children].map((cell) => cell.textContent),
    );

  it('lists the progressions of its feel in the key, with the song’s title set apart', () => {
    const { container } = render(
      <ProgressionTable tonic="G" feel="major" progressions={progressions} />,
    );
    expect(rows(container)).toEqual([['I–V–vi–IV', 'G–D–Em–C', 'Hello, Goodbye, The Beatles']]);
    expect(container.querySelector('cite')).toHaveTextContent(/^Hello, Goodbye$/);
  });

  it('leaves the song blank when there is none', () => {
    const { container } = render(
      <ProgressionTable tonic="G" feel="minor" progressions={progressions} />,
    );
    expect(rows(container)).toEqual([['vi–IV', 'Em–C', '']]);
  });

  it('draws nothing without progressions', () => {
    const { container } = render(<ProgressionTable tonic="G" feel="major" progressions={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it.each(['major', 'minor'])('draws the %s progressions from the content file', (feel) => {
    const { container } = renderVisual(`progressions ${feel}`, 'C');
    expect(rows(container)).toHaveLength(PROGRESSIONS.filter((p) => p.feel === feel).length);
  });
});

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

  function expectTrueDots(board: Element) {
    for (const { string, fret, label } of dots(board)) {
      expect(sounding(string, fret), `string ${string} fret ${fret}`).toBe(
        (pitchClass(key) + SEMITONES[label]) % 12,
      );
    }
  }

  it('CAGED: both shapes are the I chord, rooted where the captions say', () => {
    const { boards, captions } = renderFigures('diagram caged-shapes', key);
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
    const four = diatonicTriads(key).find((t) => t.number === 4)!;
    expect(sounding(5, eRoot)).toBe(pitchClass(four.root));
  });

  it('pentatonic: frets and roots are where the captions say, and the boxes are whole', () => {
    const { boards, captions } = renderFigures('diagram pentatonic-shapes', key);
    expect(boards).toHaveLength(2);
    [
      { shape: 1, string: 6 },
      { shape: 4, string: 5 },
    ].forEach(({ shape, string }, i) => {
      const [low, high] = captions[i]
        .match(new RegExp(`^Shape ${shape}, frets (\\d+) to (\\d+)\\.`))!
        .slice(1)
        .map(Number);
      expect(captions[i]).toContain(`1 is ${key}, 6 is ${minor}.`);
      expect(high - low).toBe(3);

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
      expect(drawn.every((d) => d.fret >= low && d.fret <= high)).toBe(true);

      // The lowest roots are on the named string, the minor under the index finger and the major
      // under the pinky. That fails on some higher string, as the entry says.
      const roots = (label: string) =>
        drawn.filter((d) => d.label === label).sort((a, b) => b.string - a.string);
      expect(roots('6')[0]).toMatchObject({ string, fret: low });
      expect(roots('1')[0]).toMatchObject({ string, fret: high });
      expect(roots('1').some((d) => d.fret !== high)).toBe(true);
      expect(roots('6').some((d) => d.fret !== low)).toBe(true);
    });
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
