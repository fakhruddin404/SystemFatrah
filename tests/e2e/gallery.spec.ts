import { test, expect, type Page } from '@playwright/test';

/**
 * Storefront photo galleries. Needs at least one ready-stock bag or product with several photos
 * in the target project; each test skips itself otherwise.
 */

/** Opens the first card on a listing page that shows a photo-count pill. Returns the pill count. */
async function openFirstMultiPhotoItem(page: Page, listing: string): Promise<number | null> {
  await page.goto(listing);
  const pill = page.getByTestId('photo-count').first();
  if ((await pill.count()) === 0) return null;
  const count = Number(((await pill.getAttribute('aria-label')) ?? '').split(' ')[0]);
  const card = page.locator('div.group', { has: pill });
  await card.locator('a[href]').first().click();
  await expect(page.getByTestId('image-gallery')).toBeVisible();
  return count;
}

const mainSrc = (page: Page) => page.getByTestId('image-gallery').getByRole('img').first().getAttribute('src');

test.describe('ready-stock gallery', () => {
  test('cards show a photo count, and the detail page lists every photo as a thumbnail', async ({ page }) => {
    const count = await openFirstMultiPhotoItem(page, '/ready-stock');
    test.skip(count === null, 'No ready-stock bag with several photos in this project');

    const thumbs = page.getByTestId('gallery-thumbnails').getByRole('button');
    await expect(thumbs).toHaveCount(count!);
    await expect(page.getByTestId('gallery-counter')).toHaveText(`1 / ${count}`);
  });

  test('clicking a thumbnail swaps the large photo; arrows and keys move through them', async ({ page }) => {
    const count = await openFirstMultiPhotoItem(page, '/ready-stock');
    test.skip(count === null, 'No ready-stock bag with several photos in this project');

    const first = await mainSrc(page);
    await page.getByRole('button', { name: `Show photo 2 of ${count}` }).click();
    await expect(page.getByTestId('gallery-counter')).toHaveText(`2 / ${count}`);
    expect(await mainSrc(page)).not.toBe(first);

    const n = count!;
    // 1-based position after moving `steps` from `from`, wrapping around the ends.
    const position = (from: number, steps: number) => ((((from - 1 + steps) % n) + n) % n) + 1;

    await page.getByRole('button', { name: 'Next photo' }).click();
    await expect(page.getByTestId('gallery-counter')).toHaveText(`${position(2, 1)} / ${n}`);

    await page.getByTestId('image-gallery').focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft');
    await expect(page.getByTestId('gallery-counter')).toHaveText(`${position(position(2, 1), -3)} / ${n}`);
  });

  test('previous from the first photo wraps to the last', async ({ page }) => {
    const count = await openFirstMultiPhotoItem(page, '/ready-stock');
    test.skip(count === null, 'No ready-stock bag with several photos in this project');
    await page.getByRole('button', { name: 'Previous photo' }).click();
    await expect(page.getByTestId('gallery-counter')).toHaveText(`${count} / ${count}`);
  });

  test('the cover shown on the card is the first photo in the gallery', async ({ page }) => {
    await page.goto('/ready-stock');
    const pill = page.getByTestId('photo-count').first();
    test.skip((await pill.count()) === 0, 'No ready-stock bag with several photos in this project');
    const card = page.locator('div.group', { has: pill });
    const cardSrc = await card.locator('img').first().getAttribute('src');
    await card.locator('a[href]').first().click();
    await expect(page.getByTestId('image-gallery')).toBeVisible();
    // Next may rewrite the URL through its image optimizer; compare the underlying file name.
    const file = (src: string | null) => decodeURIComponent(src ?? '').split('/').pop()?.split('?')[0].replace(/&.*/, '');
    expect(file(await mainSrc(page))).toContain(file(cardSrc)!.slice(-12));
  });
});

test.describe('pre-order gallery', () => {
  test('a product with several photos has a working gallery', async ({ page }) => {
    const count = await openFirstMultiPhotoItem(page, '/pre-order');
    test.skip(count === null, 'No pre-order product with several photos in this project');
    await expect(page.getByTestId('gallery-thumbnails').getByRole('button')).toHaveCount(count!);
    await page.getByRole('button', { name: `Show photo ${count} of ${count}` }).click();
    await expect(page.getByTestId('gallery-counter')).toHaveText(`${count} / ${count}`);
  });
});

test.describe('gallery reset between items', () => {
  test('opening another bag starts at its own first photo', async ({ page }) => {
    await page.goto('/ready-stock');
    const links = await page.locator('a[href^="/ready-stock/RS-"]').evaluateAll((els) =>
      els.map((e) => e.getAttribute('href') as string)
    );
    test.skip(links.length < 2, 'Needs at least two available bags');

    await page.goto(links[0]);
    const thumbs = page.getByTestId('gallery-thumbnails').getByRole('button');
    if ((await thumbs.count()) > 1) await thumbs.nth(1).click();

    // In-app navigation (not a reload) to the second bag.
    await page.goBack();
    await page.locator(`a[href="${links[1]}"]`).first().click();
    await expect(page).toHaveURL(new RegExp(`${links[1]}$`));
    const counter = page.getByTestId('gallery-counter');
    if ((await counter.count()) > 0) await expect(counter).toHaveText(/^1 \/ \d+$/);
  });
});
