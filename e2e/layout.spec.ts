import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

/** Opens the ready-made jam at this window size. */
async function openJam(page: Page, width: number, height = 768) {
  await page.setViewportSize({ width, height });
  await page.goto('/#/jam');
  await expect(page.getByTestId('chord-strip-item')).toHaveCount(4);
}

/** The height on screen, in px, of the smallest dot label on any board. */
function smallestDotLabel(page: Page): Promise<number> {
  return page.locator('[data-testid^="position-"] + text').evaluateAll((labels) =>
    Math.min(
      ...labels.map((label) => {
        const svg = label.closest('svg')!;
        return (
          Number(label.getAttribute('font-size')) * (svg.clientWidth / svg.viewBox.baseVal.width)
        );
      }),
    ),
  );
}

/** The rows of chord cards, as the number of cards in each. */
async function cardRows(page: Page): Promise<number[]> {
  const tops = await page
    .getByTestId('chord-strip-item')
    .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
  return [...new Set(tops)].map((top) => tops.filter((t) => t === top).length);
}

for (const [width, rows] of [
  [1440, [4]],
  [1024, [4]],
  [768, [2, 2]],
] as const) {
  test(`at ${width}px wide the chords fit and can be read`, async ({ page }) => {
    await openJam(page, width);

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    const strip = page.getByTestId('chord-strip');
    expect(await strip.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    for (const item of await page.getByTestId('chord-strip-item').all()) {
      const box = (await item.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
    }
    expect(await smallestDotLabel(page)).toBeGreaterThanOrEqual(9);
    expect(await cardRows(page)).toEqual(rows);
  });
}

for (const [width, height] of [
  [1440, 900],
  [1280, 800],
  [1024, 768],
]) {
  test(`at ${width}x${height} the whole jam is on screen`, async ({ page }) => {
    await openJam(page, width, height);
    const legend = (await page.getByTestId('solo-legend').boundingBox())!;
    expect(legend.y + legend.height).toBeLessThanOrEqual(height);
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(
      height,
    );
  });
}

test('chord card controls are big enough to touch', async ({ page }) => {
  await openJam(page, 1024);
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
  await openJam(page, 1024);
  await page.getByTestId('edit-chords').click();
  const controls = page.locator('a[href], button:enabled, select');
  const count = await controls.count();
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
  for (let i = 0; i < 5 && !(await letsJam.evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press('Tab');
  }
  await expect(letsJam).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('jam-page').locator('h1')).toBeFocused();
});
