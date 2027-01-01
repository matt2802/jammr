import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Profiler, StrictMode } from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from './App';
import { PROGRESSIONS } from './content/progressions';
import { TOPICS } from './content/topics';
import { HOME, LABELS } from './content/pages';
import { fill } from './learn/fill';
import { Markdown } from './learn/Markdown';

const items = () => screen.queryAllByTestId('chord-strip-item');
const baseFrets = () => items().map((el) => Number(el.getAttribute('data-base-fret')));
const click = (testId: string) => fireEvent.click(screen.getByTestId(testId));
const heading = () => screen.getByRole('heading', { level: 1 }).textContent;
/** The jam page's heading for the key now picked. */
const jamTitle = () =>
  fill(LABELS['jam-title'], (screen.getByTestId('key-select') as HTMLSelectElement).value);

/** Change the address the way a link or the Back button would, and wait for the page. */
async function visit(hash: string, testId: string) {
  act(() => {
    window.location.hash = hash;
  });
  await screen.findByTestId(testId);
}

async function startCustomJam() {
  click('custom-jam');
  await screen.findByTestId('jam-page');
}

function addChords(...numbers: number[]) {
  for (const number of numbers) click(`palette-chord-${number}`);
}

/** The chords on show number the same as one of the progressions in the content file. */
function expectReadyMadeJam() {
  expect(PROGRESSIONS.map((p) => p.numbers.length)).toContain(items().length);
}

beforeEach(() => {
  window.history.replaceState(null, '', '/');
});

describe('<App> — home', () => {
  it('introduces jammr without a jam to go back to', () => {
    render(<App />);
    expect(screen.getByTestId('home-page')).toBeInTheDocument();
    expect(heading()).toBe(HOME.title);
    const main = screen.getByRole('main');
    expect(main.textContent).toContain(HOME.tagline);
    const headings = [...main.querySelectorAll('h2')].map((h) => h.textContent);
    expect(headings).toContain(HOME['learn-heading']);
    const { container } = render(<Markdown text={HOME.body} tonic="C" />);
    expect(main.innerHTML).toContain(container.innerHTML);
    expect(screen.queryByTestId('back-to-jam')).toBeNull();
  });

  it('offers both jam buttons in the page body, leaving the header to the home link', () => {
    render(<App />);
    const main = within(screen.getByRole('main'));
    for (const button of ['lets-jam', 'custom-jam'] as const) {
      expect(main.getByTestId(button)).toBeVisible();
      expect(main.getByTestId(button).textContent).toBe(LABELS[button]);
    }
    const header = within(screen.getByRole('banner'));
    expect(header.getByRole('link', { name: 'jammr' })).toBeVisible();
    expect(header.queryAllByRole('button')).toHaveLength(0);
  });

  it('links back to a started jam', async () => {
    render(<App />);
    await startCustomJam();
    await visit('#/', 'home-page');
    expect(screen.getByTestId('back-to-jam')).toHaveAttribute('href', '#/jam');
  });

  it('links every Learn topic', () => {
    render(<App />);
    const topics = within(screen.getByRole('navigation', { name: 'Learn topics' }));
    expect(topics.getAllByRole('link').map((a) => a.textContent)).toEqual(
      TOPICS.map((t) => t.title),
    );
  });
});

describe('<App> — moving between pages', () => {
  const h1 = () => screen.getByRole('heading', { level: 1 });

  it('leaves focus and scrolling alone on first load', () => {
    vi.mocked(window.scrollTo).mockClear();
    window.history.replaceState(null, '', `/#/learn/${TOPICS[0].slug}`);
    render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
    expect(heading()).toBe(TOPICS[0].title);
    expect(h1()).not.toHaveFocus();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it('scrolls to the top and focuses the heading of each page it goes to', async () => {
    render(<App />);
    for (const [hash, title] of [
      ...TOPICS.map((t) => [`#/learn/${t.slug}`, t.title]),
      ['#/', HOME.title],
    ]) {
      vi.mocked(window.scrollTo).mockClear();
      act(() => {
        window.location.hash = hash;
      });
      await waitFor(() => expect(heading()).toBe(title));
      await waitFor(() => expect(h1()).toHaveFocus());
      expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    }
  });

  it('focuses the jam heading even when the jam has to be made first', async () => {
    render(<App />);
    await visit('#/jam', 'jam-page');
    expect(heading()).toBe(jamTitle());
    await waitFor(() => expect(h1()).toHaveFocus());
  });

  it('keeps focus on the button when Let\u2019s jam swaps the jam in place', async () => {
    render(<App />);
    click('lets-jam');
    await screen.findByTestId('jam-page');
    screen.getByTestId('lets-jam').focus();
    click('lets-jam');
    expect(screen.getByTestId('lets-jam')).toHaveFocus();
  });
});

describe('<App> — page titles', () => {
  it('names each page in the tab, following the jam\u2019s key', async () => {
    render(<App />);
    expect(document.title).toBe('jammr');

    await visit(`#/learn/${TOPICS[0].slug}`, 'learn-page');
    expect(document.title).toBe(`${TOPICS[0].title} · jammr`);

    await visit('#/', 'home-page');
    expect(document.title).toBe('jammr');

    await startCustomJam();
    expect(document.title).toBe(`${jamTitle()} · jammr`);
    fireEvent.change(screen.getByTestId('key-select'), { target: { value: 'E' } });
    expect(document.title).toBe(`${fill(LABELS['jam-title'], 'E')} · jammr`);
  });
});

describe('<App> — jams', () => {
  it('goes from home to a ready-made jam with the picker closed', async () => {
    render(<App />);
    click('lets-jam');
    await screen.findByTestId('jam-page');
    expectReadyMadeJam();
    expect(screen.queryByTestId('chord-palette')).toBeNull();
    expect(heading()).toBe(jamTitle());
  });

  it('swaps the jam in place on the jam page', async () => {
    render(<App />);
    click('lets-jam');
    await screen.findByTestId('jam-page');
    const snapshot = () =>
      heading() +
      items()
        .map((el) => el.textContent)
        .join();
    const first = snapshot();
    click('lets-jam');
    expectReadyMadeJam();
    expect(snapshot()).not.toBe(first);
  });

  it('loads a ready-made jam when opened on the jam address, even in strict mode', () => {
    window.history.replaceState(null, '', '/#/jam');
    render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
    expectReadyMadeJam();
  });

  it('never paints an unstarted jam on the way to a random one', () => {
    window.history.replaceState(null, '', '/#/jam');
    // Whether each commit showed a jam.
    const commits: boolean[] = [];
    const record = () => commits.push(screen.queryByTestId('edit-chords') !== null);
    render(
      <Profiler id="app" onRender={record}>
        <App />
      </Profiler>,
    );
    expect(commits[0]).toBe(false);
    expect(commits.at(-1)).toBe(true);
  });

  it('keeps the jam buttons in the jam page header', async () => {
    render(<App />);
    await startCustomJam();
    const header = within(screen.getByRole('banner'));
    expect(header.getByTestId('lets-jam')).toBeVisible();
    expect(header.getByTestId('custom-jam')).toBeVisible();
  });

  it('closes an open picker on Let\u2019s jam', async () => {
    render(<App />);
    await startCustomJam();
    expect(screen.getByTestId('chord-palette')).toBeVisible();
    click('lets-jam');
    expect(screen.queryByTestId('chord-palette')).toBeNull();
    expectReadyMadeJam();
  });

  it('empties the chords and opens the picker on Custom jam', async () => {
    render(<App />);
    click('lets-jam');
    await screen.findByTestId('jam-page');
    click('custom-jam');
    expect(items()).toHaveLength(0);
    expect(screen.getByTestId('chord-palette')).toBeVisible();
  });

  it('keeps an empty custom jam empty after visiting home', async () => {
    render(<App />);
    await startCustomJam();
    expect(items()).toHaveLength(0);
    expect(screen.getByTestId('chord-palette')).toBeVisible();
    expect(screen.getByTestId('chord-strip-empty').textContent).toBe(LABELS['no-chords-editing']);

    await visit('#/', 'home-page');
    await visit('#/jam', 'jam-page');
    expect(items()).toHaveLength(0);
  });

  it('shows reorder and remove controls only while editing', async () => {
    render(<App />);
    click('lets-jam');
    await screen.findByTestId('jam-page');
    const editing = ['move-left', 'move-right', 'remove-chord'];
    const count = (testId: string) => screen.queryAllByTestId(testId).length;
    const expectEditControls = (expected: number) => {
      expect(editing.map(count)).toEqual([expected, expected, expected]);
      expect(count('nudge-up')).toBe(items().length);
      expect(count('nudge-down')).toBe(items().length);
    };

    const edit = screen.getByTestId('edit-chords');
    expectEditControls(0);
    expect(edit).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(edit);
    expectEditControls(items().length);
    expect(edit).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('chord-palette')).toBeVisible();
    fireEvent.click(edit);
    expectEditControls(0);
    expect(screen.queryByTestId('chord-palette')).toBeNull();
  });

  it('builds C major I–V–vi–IV and controls the grips end to end', async () => {
    render(<App />);
    await startCustomJam();
    addChords(1, 5, 6, 4);
    expect(items()).toHaveLength(4);
    const strip = screen.getByTestId('chord-strip');
    expect(within(strip).getAllByTestId('fretboard')).toHaveLength(4);

    // playable grips near each other on the neck
    const start = baseFrets();
    expect(Math.max(...start) - Math.min(...start)).toBeLessThanOrEqual(2);

    // global step moves every grip up the neck together
    click('global-up');
    await waitFor(() =>
      expect(baseFrets().reduce((a, b) => a + b)).toBeGreaterThan(start.reduce((a, b) => a + b)),
    );

    // per-chord nudge changes only that chord
    const beforeNudge = baseFrets();
    fireEvent.click(within(items()[2]).getByTestId('nudge-up'));
    const afterNudge = baseFrets();
    expect(afterNudge[2]).not.toBe(beforeNudge[2]);
    expect(afterNudge.filter((f, i) => f !== beforeNudge[i])).toHaveLength(1);
  });

  it('puts an info link beside Key, Chords and Solo, outside the Key label', async () => {
    render(<App />);
    await startCustomJam();
    const sections = screen.getAllByRole('region');
    expect(sections).toHaveLength(2);
    for (const place of [screen.getByRole('banner'), ...sections]) {
      const link = within(place).getByRole('link', { name: /^Learn about/ });
      expect(link.closest('label')).toBeNull();
    }
  });

  it('heads the chord and solo sections, with the solo neck', async () => {
    render(<App />);
    await startCustomJam();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(heading()).toBe(fill(LABELS['jam-title'], 'C'));
    const [chords, solo] = screen.getAllByRole('region');
    expect(chords).toHaveAccessibleName(LABELS.chords);
    expect(solo).toHaveAccessibleName(LABELS.solo);
    expect(within(solo).getByTestId('fretboard')).toHaveAttribute(
      'aria-label',
      'Solo neck in C / Am: shape 1 at frets 5 to 8, shape 4 at frets 12 to 15',
    );
  });
});
