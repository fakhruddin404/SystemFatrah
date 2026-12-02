import { test, expect } from '@playwright/test';

/**
 * Our Story page and the permanent /craft redirect.
 */

const RETIRED = /hamzah|mek weh|banggol|natural dye|dye bath|\bboil|generations|wax|canting|honest about the cloth|do not make the batik fabric|shopee/i;

test.describe('Our Story', () => {
  test('/craft permanently redirects to /about', async ({ page, request }) => {
    const res = await request.get('/craft', { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers()['location']).toMatch(/\/about$/);

    await page.goto('/craft');
    await expect(page).toHaveURL(/\/about$/);
  });

  test('tells the story in English with the confirmed facts', async ({ page }) => {
    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Batik and kain pelikat, made by hand.');

    const text = await page.locator('main').innerText();
    expect(text).toContain('We have been dedicated bag and craft makers since 2014, working exclusively with batik and kain pelikat.');
    expect(text).toContain('Batik & Kain Pelikat');
    expect(text).toContain('Terengganu & Damansara, PJ');
    expect(text).toMatch(/100% handmade/i);
    expect(text).not.toMatch(RETIRED);
  });

  test('has no "Honest about the cloth" section', async ({ page }) => {
    await page.goto('/about');
    await expect(page.getByText('Honest about the cloth')).toHaveCount(0);
    await expect(page.getByText(/do not make the batik fabric/i)).toHaveCount(0);
  });

  test('switches to Bahasa Melayu', async ({ page }) => {
    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByRole('button', { name: 'EN / BM' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Batik dan kain pelikat, dihasilkan dengan tangan.'
    );
    const text = await page.locator('main').innerText();
    expect(text).toContain('Kami ialah pembuat beg dan kraf sejak 2014, hanya menggunakan kain batik dan kain pelikat.');
    expect(text).toContain('Batik dan Kain Pelikat');
    expect(text).not.toContain('We have been dedicated');
  });
  test('links to both ways of buying and the social profiles', async ({ page }) => {
    await page.goto('/about');
    const main = page.locator('main');
    await expect(main.getByRole('link', { name: 'Shop Ready Stock' })).toHaveAttribute('href', '/ready-stock');
    await expect(main.getByRole('link', { name: 'Browse Pre-order' })).toHaveAttribute('href', '/pre-order');
    await expect(main.getByRole('link', { name: 'Instagram' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/beg_batik/'
    );
  });
});
