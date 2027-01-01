import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

/** Everything about the jam that a visit to Learn must leave alone. */
async function jamState(page: Page) {
  const items = page.getByTestId('chord-strip-item');
  return {
    key: await page.getByTestId('key-select').inputValue(),
    labels: await page.getByTestId('chord-label').allTextContents(),
    names: await page.getByTestId('chord-name').allTextContents(),
    grips: await items.evaluateAll((els) =>
      els.map((el) => `${el.getAttribute('data-shape')}${el.getAttribute('data-base-fret')}`),
    ),
    editing: await page.getByTestId('edit-chords').getAttribute('aria-pressed'),
    highlights: await page
      .locator('[data-testid^="highlight-"][aria-pressed="true"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('data-testid'))),
  };
}

const LINKS = [
  { name: 'Learn about The number system', slug: 'number-system', title: 'The number system' },
  { name: 'Learn about CAGED shapes', slug: 'caged-shapes', title: 'CAGED shapes' },
  { name: 'Learn about Pentatonic shapes', slug: 'pentatonic-shapes', title: 'Pentatonic shapes' },
];

test('info links open their topics and the jam comes back unchanged', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('custom-jam').click();
  for (const number of [1, 5, 6, 4]) await page.getByTestId(`palette-chord-${number}`).click();
  await page.getByTestId('key-select').selectOption('A');
  await page.getByTestId('global-up').click();
  await page.getByTestId('chord-strip-item').nth(0).getByTestId('nudge-up').click();
  await page.getByTestId('highlight-shape1').click();
  const before = await jamState(page);
  expect(before).toMatchObject({
    key: 'A',
    labels: ['I', 'V', 'vi', 'IV'],
    editing: 'true',
    highlights: ['highlight-shape1'],
  });

  for (const { name, slug, title } of LINKS) {
    const h1 = page.getByRole('heading', { level: 1 });
    await page.getByRole('link', { name }).click();
    await expect(page).toHaveURL(new RegExp(`#/learn/${slug}$`));
    await expect(h1).toHaveText(title);
    await expect(page.getByTestId('learn-page')).toContainText('A / F#m');
    await page.getByTestId('back-to-jam').click();
    await expect(h1).toHaveText('Jam in A / F#m');
    expect(await jamState(page)).toEqual(before);

    await page.getByRole('link', { name }).click();
    await expect(h1).toHaveText(title);
    await page.goBack();
    await expect(h1).toHaveText('Jam in A / F#m');
    expect(await jamState(page)).toEqual(before);
  }
});

test('changing page starts at the top with the heading focused', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 400 });
  await page.goto('/#/learn/caged-shapes');
  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).toHaveText('CAGED shapes');
  await expect(h1).not.toBeFocused();

  const scrollToEnd = () => page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const scrollTop = () => page.evaluate(() => window.scrollY);
  await scrollToEnd();
  expect(await scrollTop()).toBeGreaterThan(0);
  await page.evaluate(() => (window.location.hash = '#/learn/pentatonic-shapes'));
  await expect(h1).toHaveText('Pentatonic shapes');
  await expect(h1).toBeFocused();
  await expect(h1).toHaveCSS('outline-style', 'none');
  expect(await scrollTop()).toBe(0);

  await scrollToEnd();
  await page.goBack();
  await expect(h1).toHaveText('CAGED shapes');
  await expect(h1).toBeFocused();
  await expect.poll(scrollTop).toBe(0);
});
