import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

async function useProgression(page: Page, text: string) {
  await page.getByTestId('entry-chords').click();
  await page.getByTestId('progression-input').fill(text);
  await page.getByTestId('progression-submit').click();
}

test.describe('Jam Sheet — start from a progression', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Am F C G infers A minor (its opening chord) and populates the strip', async ({ page }) => {
    await useProgression(page, 'Am F C G');
    await expect(page.getByTestId('key-candidate-0')).toHaveText('Am');
    await expect(page.getByTestId('key-candidate-0')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('chord-strip-item')).toHaveCount(4);
  });

  test('G D Em C infers G major', async ({ page }) => {
    await useProgression(page, 'G D Em C');
    await expect(page.getByTestId('key-candidate-0')).toHaveText('G');
    await expect(page.getByTestId('key-candidate-0')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('chord-strip-item')).toHaveCount(4);
  });

  test('an unparseable token shows a message and does not populate the strip', async ({
    page,
  }) => {
    await useProgression(page, 'Am Xyz');
    await expect(page.getByTestId('progression-error')).toContainText('Xyz');
    await expect(page.getByTestId('chord-strip-item')).toHaveCount(0);
  });

  test('a diminished chord shows a message and does not populate the strip', async ({ page }) => {
    await useProgression(page, 'Bdim F C G');
    await expect(page.getByTestId('progression-error')).toContainText(/diminished/i);
    await expect(page.getByTestId('chord-strip-item')).toHaveCount(0);
  });

  test('the diatonic palette fallback still works in "start from key" mode', async ({ page }) => {
    await expect(page.locator('[data-testid^="palette-chord-"]')).toHaveCount(6);
    await page.getByTestId('palette-chord-1').click();
    await expect(page.getByTestId('chord-strip-item')).toHaveCount(1);
  });
});
