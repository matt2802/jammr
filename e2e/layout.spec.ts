import { test, expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

interface Jam {
  name: string;
  key: string;
  numbers: number[];
  /** Step all the grips to the bottom of the neck. */
  lowest?: boolean;
}

const FOUR: Jam = { name: 'a four-chord jam', key: 'C', numbers: [1, 5, 6, 4] };
const OPEN: Jam = {
  name: 'an open-position jam in E',
  key: 'E',
  numbers: [1, 5, 6, 4],
  lowest: true,
};
const EIGHT: Jam = { name: 'an eight-chord jam', key: 'C', numbers: [1, 5, 6, 4, 2, 3, 4, 5] };
const EMPTY: Jam = { name: 'an empty custom jam', key: 'C', numbers: [] };

/** Builds this jam through Custom jam and the key picker, and closes the chord picker. */
async function openJam(page: Page, jam: Jam, width: number, height = 768) {
  await page.setViewportSize({ width, height });
  await page.goto('/');
  await page.getByTestId('custom-jam').click();
  await page.getByTestId('key-select').selectOption(jam.key);
  for (const number of jam.numbers) await page.getByTestId(`palette-chord-${number}`).click();
  await page.getByTestId('edit-chords').click();
  if (jam.lowest) {
    const down = page.getByTestId('global-down');
    while (await down.isEnabled()) await down.click();
    const first = page.getByTestId('chord-strip-item').first();
    await expect(first).toHaveAttribute('data-base-fret', '0');
  }
  await expect(page.getByTestId('chord-strip-item')).toHaveCount(jam.numbers.length);
}

/** The height on screen, in px, of the smallest of these SVG texts. */
async function smallestText(texts: Locator): Promise<number> {
  const sizes = await texts.evaluateAll((els) =>
    els.map((el) => {
      const svg = el.closest('svg')!;
      return Number(el.getAttribute('font-size')) * (svg.clientWidth / svg.viewBox.baseVal.width);
    }),
  );
  // An empty list would pass any minimum, so a stale selector has to fail here.
  expect(sizes.length).toBeGreaterThan(0);
  return Math.min(...sizes);
}

/** How many fret numbers overlap a dot on their own board. */
function coveredFretNumbers(page: Page): Promise<number> {
  return page.getByTestId('fret-number').evaluateAll(
    (numbers) =>
      numbers.filter((number) => {
        const a = number.getBoundingClientRect();
        return [...number.closest('svg')!.querySelectorAll('[data-testid^="position-"]')].some(
          (dot) => {
            const b = dot.getBoundingClientRect();
            return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
          },
        );
      }).length,
  );
}

/** The rows of chord cards, as the number of cards in each. */
async function cardRows(page: Page): Promise<number[]> {
  const tops = await page
    .getByTestId('chord-strip-item')
    .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
  return [...new Set(tops)].map((top) => tops.filter((t) => t === top).length);
}

for (const [width, columns] of [
  [1440, 4],
  [1024, 4],
  [980, 4],
  [979, 2],
  [768, 2],
] as const) {
  for (const jam of [FOUR, OPEN, EIGHT, EMPTY]) {
    test(`at ${width}px wide, ${jam.name} fits and can be read`, async ({ page }) => {
      await openJam(page, jam, width);

      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
      const rows = Array<number>(jam.numbers.length / columns).fill(columns);
      expect(await cardRows(page)).toEqual(rows);
      if (jam.numbers.length === 0) return;

      const strip = page.getByTestId('chord-strip');
      expect(await strip.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
      for (const item of await page.getByTestId('chord-strip-item').all()) {
        const box = (await item.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
      }
      const dotLabels = page.locator('[data-testid^="position-"] + text');
      expect(await smallestText(dotLabels)).toBeGreaterThanOrEqual(9);
      expect(await smallestText(page.getByTestId('fret-number'))).toBeGreaterThanOrEqual(9);
      expect(await coveredFretNumbers(page)).toBe(0);
    });
  }
}

for (const [width, height] of [
  [1440, 900],
  [1440, 780],
  [1366, 768],
  [1280, 800],
  [1024, 768],
]) {
  for (const jam of [FOUR, OPEN]) {
    test(`at ${width}x${height}, ${jam.name} and the solo neck are on screen`, async ({ page }) => {
      await openJam(page, jam, width, height);
      const legend = (await page.getByTestId('solo-legend').boundingBox())!;
      expect(legend.y + legend.height).toBeLessThanOrEqual(height);
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(
        height,
      );
    });
  }
}

test('a wide screen gets a centred page, with the header lined up over it', async ({ page }) => {
  await openJam(page, FOUR, 1600, 900);
  const main = (await page.getByRole('main').boundingBox())!;
  expect(main.width).toBe(1280);
  expect(main.x).toBe(160);

  const cards = page.getByTestId('chord-strip-item');
  const first = (await cards.first().boundingBox())!;
  const last = (await cards.last().boundingBox())!;
  const header = page.getByRole('banner');
  const brand = (await header.getByRole('link', { name: 'jammr', exact: true }).boundingBox())!;
  const info = (await header.locator('.info-link span').boundingBox())!;
  expect(Math.abs(brand.x - first.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(info.x + info.width - (last.x + last.width))).toBeLessThanOrEqual(3);
  expect((await header.boundingBox())!.width).toBe(1600);
});

test('on a phone, every card button fits its card and can be touched', async ({ page }) => {
  await openJam(page, FOUR, 390, 844);
  await page.getByTestId('edit-chords').click();

  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const cards = await page.getByTestId('chord-strip-item').all();
  expect(cards).toHaveLength(4);
  for (const card of cards) {
    const frame = (await card.boundingBox())!;
    const buttons = await card.locator('button').all();
    expect(buttons).toHaveLength(5);
    for (const button of buttons) {
      const box = (await button.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(32);
      expect(box.x).toBeGreaterThanOrEqual(frame.x);
      expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width);
    }
  }
});

test('chord card controls are big enough to touch', async ({ page }) => {
  await openJam(page, FOUR, 1024);
  await page.getByTestId('edit-chords').click();
  const buttons = await page.getByTestId('chord-strip-item').locator('button').all();
  expect(buttons).toHaveLength(20);
  for (const button of buttons) {
    const box = (await button.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(32);
    expect(box.width).toBeGreaterThanOrEqual(32);
  }
});

test('every control has a name and shows where the keyboard is', async ({ page }) => {
  await openJam(page, FOUR, 1024);
  await page.getByTestId('edit-chords').click();
  const controls = page.locator('a[href], button:enabled, select');
  const count = await controls.count();
  expect(count).toBeGreaterThan(0);
  // Start from the first control, arriving by keyboard so the focus style applies.
  await controls.first().focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  for (let i = 0; i < count; i++) {
    if (i > 0) await page.keyboard.press('Tab');
    const focused = page.locator(':focus');
    await expect(focused).toHaveAccessibleName(/\S/);
    await expect(focused).toHaveCSS('outline-style', 'solid');
    await expect(focused).toHaveCSS('outline-width', '3px');
  }
});

test('a jam can be started by keyboard alone', async ({ page }) => {
  await page.goto('/');
  const letsJam = page.getByTestId('lets-jam');
  await expect(letsJam).toBeVisible();
  // The home page's own text may put any number of links ahead of the button.
  const stops = await page.locator('a[href], button').count();
  for (
    let i = 0;
    i < stops && !(await letsJam.evaluate((el) => el === document.activeElement));
    i++
  ) {
    await page.keyboard.press('Tab');
  }
  await expect(letsJam).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('jam-page').locator('h1')).toBeFocused();
});
