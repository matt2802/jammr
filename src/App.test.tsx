import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Profiler, StrictMode } from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from './App';

const items = () => screen.queryAllByTestId('chord-strip-item');
const baseFrets = () => items().map((el) => Number(el.getAttribute('data-base-fret')));
const click = (testId: string) => fireEvent.click(screen.getByTestId(testId));
const heading = () => screen.getByRole('heading', { level: 1 }).textContent;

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

beforeEach(() => {
  window.history.replaceState(null, '', '/');
});

describe('<App> — home', () => {
  it('introduces jammr without a jam to go back to', () => {
    render(<App />);
    expect(screen.getByTestId('home-page')).toBeInTheDocument();
    expect(heading()).toBe('jammr');
    expect(screen.getByText('A practice map for jamming with a looper pedal.')).toBeVisible();
    expect(screen.getByText('Get a progression and record it on your looper.')).toBeVisible();
    expect(screen.queryByTestId('back-to-jam')).toBeNull();
  });

  it('offers both jam buttons in the page body, leaving the header to the home link', () => {
    render(<App />);
    const main = within(screen.getByRole('main'));
    expect(main.getByRole('button', { name: "Let's jam" })).toBeVisible();
    expect(main.getByRole('button', { name: 'Custom jam' })).toBeVisible();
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
    expect(topics.getAllByRole('link').map((a) => a.textContent)).toEqual([
      'The number system',
      'Progressions',
      'CAGED shapes',
      'Pentatonic shapes',
      'The looper method',
    ]);
  });
});

describe('<App> — moving between pages', () => {
  const h1 = () => screen.getByRole('heading', { level: 1 });

  it('leaves focus and scrolling alone on first load', () => {
    vi.mocked(window.scrollTo).mockClear();
    window.history.replaceState(null, '', '/#/learn/caged-shapes');
    render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
    expect(heading()).toBe('CAGED shapes');
    expect(h1()).not.toHaveFocus();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  it('scrolls to the top and focuses the heading of each page it goes to', async () => {
    render(<App />);
    for (const [hash, title] of [
      ['#/learn/looper-method', 'The looper method'],
      ['#/learn/pentatonic-shapes', 'Pentatonic shapes'],
      ['#/', 'jammr'],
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
    expect(heading()).toMatch(/^Jam in/);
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

describe('<App> — jams', () => {
  it('goes from home to a four-chord jam with the picker closed', async () => {
    render(<App />);
    click('lets-jam');
    await screen.findByTestId('jam-page');
    expect(items()).toHaveLength(4);
    expect(screen.queryByTestId('chord-palette')).toBeNull();
    expect(heading()).toMatch(/^Jam in [A-G] \/ [A-G]#?m$/);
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
    expect(items()).toHaveLength(4);
    expect(snapshot()).not.toBe(first);
  });

  it('loads four chords when opened on the jam address, even in strict mode', () => {
    window.history.replaceState(null, '', '/#/jam');
    render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
    expect(items()).toHaveLength(4);
  });

  it('never paints an unstarted jam on the way to a random one', () => {
    window.history.replaceState(null, '', '/#/jam');
    const commits: string[] = [];
    render(
      <Profiler id="app" onRender={() => commits.push(document.body.textContent ?? '')}>
        <App />
      </Profiler>,
    );
    expect(commits[0]).not.toMatch(/Jam in|Add chords|Edit chords/);
    expect(commits.at(-1)).toMatch(/Jam in/);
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
    expect(items()).toHaveLength(4);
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
    expect(screen.getByText('Add chords with the picker above.')).toBeVisible();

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
      expect(count('nudge-up')).toBe(4);
      expect(count('nudge-down')).toBe(4);
    };

    const edit = screen.getByRole('button', { name: 'Edit chords' });
    expectEditControls(0);
    expect(edit).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(edit);
    expectEditControls(4);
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
    const link = (title: string) => screen.getByRole('link', { name: `Learn about ${title}` });
    expect(link('The number system')).toHaveAttribute('href', '#/learn/number-system');
    expect(link('The number system').closest('label')).toBeNull();
    expect(screen.getByRole('banner')).toContainElement(link('The number system'));
    const chords = within(screen.getByRole('region', { name: 'Chords' }));
    expect(chords.getByRole('link')).toBe(link('CAGED shapes'));
    const solo = within(screen.getByRole('region', { name: 'Solo' }));
    expect(solo.getByRole('link')).toBe(link('Pentatonic shapes'));
  });

  it('heads the chord and solo sections, with the solo neck', async () => {
    render(<App />);
    await startCustomJam();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(heading()).toBe('Jam in C / Am');
    expect(screen.getByRole('region', { name: 'Chords' })).toBeInTheDocument();
    const solo = screen.getByRole('region', { name: 'Solo' });
    expect(within(solo).getByTestId('fretboard')).toHaveAttribute(
      'aria-label',
      'Solo neck in C / Am: shape 1 at frets 5 to 8, shape 4 at frets 12 to 15',
    );
  });
});
