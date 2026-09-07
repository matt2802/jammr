import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

/** The `baseFret` of every grip in the strip, left to right. */
function baseFrets(page: Page): Promise<number[]> {
  return page
    .getByTestId('chord-strip-item')
    .evaluateAll((els) => els.map((el) => Number(el.getAttribute('data-base-fret'))));
}

const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);

test.describe('Jam Sheet — start from key', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  async function buildCMajorLoop(page: Page) {
    for (const number of [1, 5, 6, 4]) {
      await page.getByTestId(`palette-chord-${number}`).click();
    }
  }

  test('builds C major I–V–vi–IV and moves the grips as a set', async ({ page }) => {
    await buildCMajorLoop(page);
    await expect(page.getByTestId('chord-strip').getByTestId('fretboard')).toHaveCount(4);
    await expect(page.getByTestId('chord-strip-item')).toHaveCount(4);

    const start = await baseFrets(page);

    // Global up moves every grip up the neck; global down brings the set back.
    await page.getByTestId('global-up').click();
    const stepped = await baseFrets(page);
    expect(sum(stepped)).toBeGreaterThan(sum(start));

    // The boards share one fret zone — at most one grip falls back to its own window,
    // so no more than two distinct fret-number labels across the strip.
    const labels = await page
      .locator('[data-testid="chord-strip-item"] [data-testid="fret-number"]')
      .allTextContents();
    expect(new Set(labels).size).toBeLessThanOrEqual(2);

    await page.getByTestId('global-down').click();
    expect(await baseFrets(page)).toEqual(start);
  });

  test('per-chord nudge moves only its own grip', async ({ page }) => {
    await buildCMajorLoop(page);
    await page.getByTestId('global-up').click();

    const before = await baseFrets(page);
    await page.getByTestId('chord-strip-item').nth(2).getByTestId('nudge-up').click();
    const after = await baseFrets(page);

    expect(after[2]).not.toBe(before[2]);
    expect(after.filter((f, i) => f !== before[i])).toHaveLength(1);
  });

  test('a per-chord nudge never overshoots its range', async ({ page }) => {
    await buildCMajorLoop(page);
    const item = page.getByTestId('chord-strip-item').first();
    const up = item.getByTestId('nudge-up');
    const down = item.getByTestId('nudge-down');

    // Nudge to the top; the up button ends up disabled, so no dead offset is banked.
    for (let i = 0; i < 12 && (await up.isEnabled()); i++) await up.click();
    await expect(up).toBeDisabled();

    // One press down moves immediately.
    const shapeAtTop = await item.getAttribute('data-shape');
    await down.click();
    await expect(item).not.toHaveAttribute('data-shape', shapeAtTop ?? '');
  });

  test('the palette carries no diminished chord', async ({ page }) => {
    await expect(page.locator('[data-testid^="palette-chord-"]')).toHaveCount(6);
    await expect(page.getByText('°')).toHaveCount(0);
  });
});
