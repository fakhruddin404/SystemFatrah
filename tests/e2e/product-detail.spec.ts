import { existsSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';

/**
 * Product detail e2e: the description follows the EN/BM toggle (one language at a time, falling
 * back to the other when one is blank), plus the made-to-order 2–4 week note (hardcoded English
 * copy on the page).
 *
 * Validates: Requirements 14.7, 12.3
 */

if (existsSync('.env.local')) {
  try {
    process.loadEnvFile('.env.local');
  } catch {
    /* ignore */
  }
}

interface Row {
  id: string;
  name: string;
  description_en: string | null;
  description_ms: string | null;
}

async function fetchRows(): Promise<Row[] | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const res = await fetch(
    `${url}/rest/v1/products?select=id,name,description_en,description_ms&order=sort_order,id`,
    { headers: { apikey: key, Authorization: `Bearer ${key}` } },
  );
  if (!res.ok) return null;
  return (await res.json()) as Row[];
}

const blank = (v: string | null | undefined) => !v || v.trim() === '';

/** The description a visitor should see: the active language, else the other one. */
function expectedDescription(row: Row, lang: 'en' | 'ms'): string {
  const [primary, secondary] = lang === 'en' ? [row.description_en, row.description_ms] : [row.description_ms, row.description_en];
  return (blank(primary) ? secondary : primary)?.trim() ?? '';
}

async function expectMadeToOrderNote(page: Page) {
  const note = page.locator('p', { hasText: 'Made to order — allow' });
  await expect(note).toBeVisible();
  await expect(note).toContainText('2–4 weeks');
}

async function toggleLanguage(page: Page) {
  await page.getByRole('button', { name: 'EN / BM' }).click();
}

test.describe('product detail', () => {
  test('shows one description at a time, follows the language toggle and the made-to-order note', async ({ page }) => {
    const rows = await fetchRows();

    if (rows && rows.length > 0) {
      for (const row of rows) {
        await page.goto(`/products/${row.id}`);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(row.name);
        const description = page.getByTestId('product-description');

        // English is the default language.
        await expect(description).toHaveText(expectedDescription(row, 'en'));
        await expectMadeToOrderNote(page);

        await toggleLanguage(page);
        await expect(description).toHaveText(expectedDescription(row, 'ms'));

        // Only one description is ever on the page, never both stacked.
        await expect(page.getByTestId('product-description')).toHaveCount(1);
        const en = expectedDescription(row, 'en');
        const ms = expectedDescription(row, 'ms');
        if (en !== ms) await expect(page.getByText(en, { exact: true })).toHaveCount(0);
      }
    } else {
      // Fallback (no Supabase env): discover a product from the homepage.
      await page.goto('/');
      const href = await page
        .locator('#collection a[href^="/products/"]')
        .first()
        .getAttribute('href');
      expect(href).toMatch(/^\/products\/.+/);
      await page.goto(href!);
      const description = page.getByTestId('product-description');
      await expect(description).toHaveCount(1);
      const en = (await description.innerText()).trim();
      expect(en.length).toBeGreaterThan(0);
      await toggleLanguage(page);
      await expect(description).toHaveCount(1);
      expect((await description.innerText()).trim().length).toBeGreaterThan(0);
      await expectMadeToOrderNote(page);
    }
  });

  test('a product with a description in one language only shows it in both languages', async ({ page }) => {
    const rows = await fetchRows();
    const partial = rows?.find((r) => blank(r.description_en) !== blank(r.description_ms));
    test.skip(!partial, 'No product with a single-language description in this data set');

    await page.goto(`/products/${partial!.id}`);
    const description = page.getByTestId('product-description');
    const only = (blank(partial!.description_en) ? partial!.description_ms : partial!.description_en)!.trim();
    await expect(description).toHaveText(only);
    await toggleLanguage(page);
    await expect(description).toHaveText(only);
  });

  test('unknown product id shows the 404 page', async ({ page }) => {
    const res = await page.goto('/products/does-not-exist');
    expect(res?.status()).toBe(404);
    await expect(page.getByText(/could not be found|not found/i).first()).toBeVisible();
    await expect(page.locator('p', { hasText: 'Made to order — allow' })).toHaveCount(0);
  });
});
