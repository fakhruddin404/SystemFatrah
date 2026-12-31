import { test, expect } from '@playwright/test';

/**
 * Ready-stock browsing and ordering. Needs at least one available bag in the target project
 * (staging has the sample bags from `npm run seed`); the tests skip themselves otherwise.
 * window.open is stubbed so we never navigate to WhatsApp.
 */

declare global {
  interface Window {
    __opened: { url: string; target?: string }[];
  }
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.__opened = [];
    window.open = ((url?: string | URL, target?: string) => {
      window.__opened.push({ url: String(url), target });
      return null;
    }) as typeof window.open;
  });
});

test.describe('ready stock', () => {
  test('lists available bags with green Ready Stock badges', async ({ page }) => {
    await page.goto('/ready-stock');
    const cards = page.locator('h3');
    test.skip((await cards.count()) === 0, 'No ready-stock bags available in this project');

    await expect(page.locator('[data-variant="ready"]').first()).toBeVisible();
    await expect(page.locator('[data-variant="preorder"]')).toHaveCount(0);
    const links = await page.locator('a[href^="/ready-stock/"]').evaluateAll((els) =>
      els.map((e) => e.getAttribute('href'))
    );
    expect(links.length).toBe(await cards.count());
    for (const href of links) expect(href).toMatch(/^\/ready-stock\/RS-/);
  });

  test('a bag has its own page, can be added once, and is ordered by code', async ({ page }) => {
    await page.goto('/ready-stock');
    const first = page.locator('a[href^="/ready-stock/"]').first();
    test.skip((await first.count()) === 0, 'No ready-stock bags available in this project');

    const href = await first.getAttribute('href');
    await page.goto(href!);
    const code = (await page.getByTestId('ready-code').innerText()).trim();
    expect(code).toMatch(/^RS-/);
    await expect(page.locator('[data-variant="ready"]').first()).toBeVisible();

    // Quantity is fixed at 1: no stepper on a one-of-a-kind bag.
    await expect(page.getByLabel('Increase quantity')).toHaveCount(0);

    await page.getByRole('button', { name: '+ Add to Cart' }).click();
    const drawer = page.getByRole('complementary', { name: 'Shopping cart' });
    await expect(drawer).toContainText(code);
    await expect(drawer).toContainText('(1 item)');
    await expect(drawer.getByLabel('Increase')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'In your cart' })).toBeDisabled();

    await drawer.getByRole('button', { name: 'Order via WhatsApp' }).click();
    await expect
      .poll(async () => (await page.evaluate(() => window.__opened)).some((o) => o.url.includes('wa.me')))
      .toBe(true);
    const opened = await page.evaluate(() => window.__opened);
    const wa = opened.find((o) => o.url.includes('wa.me'))!;
    const text = new URL(wa.url).searchParams.get('text') ?? '';
    expect(text).toContain(`[${code}]`);
    expect(text).toContain('Ready stock (one-of-a-kind)');
    expect(text).toContain('Delivery fee will be confirmed on WhatsApp.');
    expect(text).not.toContain('allow 2–4 weeks');
    // The item's cover photo link sits on its own line under the item.
    const lines = text.split('\n');
    const at = lines.findIndex((l) => l.includes(`[${code}]`));
    expect(lines[at + 1]).toMatch(/^ {2}https?:\/\//);
  });

  test('a sold or unknown code shows a friendly page that links back', async ({ page }) => {
    const res = await page.goto('/ready-stock/RS-DOES-NOT-EXIST');
    expect(res?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This bag is no longer available');
    await expect(page.getByRole('link', { name: 'See ready stock' })).toHaveAttribute('href', '/ready-stock');
    await expect(page.getByRole('link', { name: 'Browse pre-order' })).toHaveAttribute('href', '/pre-order');
  });

  test('home shows a Ready now strip only when bags are available', async ({ page }) => {
    await page.goto('/');
    const strip = page.locator('#ready-now');
    const available = await page.request.get('/ready-stock').then((r) => r.text());
    const hasBags = /data-variant="ready"/.test(available);
    if (hasBags) {
      await expect(strip).toBeAttached();
      await expect(strip.locator('[data-variant="ready"]').first()).toBeVisible();
    } else {
      await expect(strip).toHaveCount(0);
    }
  });
});

test.describe('options on pre-order products', () => {
  test('a product with options needs one chosen; a product without options does not', async ({ page }) => {
    await page.goto('/pre-order');
    const hrefs = await page.locator('a[href^="/products/"]').evaluateAll((els) =>
      els.map((e) => e.getAttribute('href') as string)
    );
    test.skip(hrefs.length === 0, 'No products rendered');

    let sawOptions = false;
    let sawPlain = false;
    for (const href of hrefs) {
      await page.goto(href);
      const hasOptions = (await page.getByRole('radio').count()) > 0;
      const add = page.getByRole('button', { name: '+ Add to Cart' });
      if (hasOptions) {
        sawOptions = true;
        // The selector is labelled Option, and its radiogroup is named by that label.
        await expect(page.getByRole('radiogroup', { name: 'Option' })).toBeVisible();
        await expect(page.getByRole('status')).toContainText('Please choose an option.');
        // Pressing too early points at the options instead of adding anything.
        await add.click();
        await expect(page.getByTestId('option-area')).toHaveAttribute('data-missing', 'true');
        await expect(page.getByRole('radio').first()).toBeFocused();
        await page.getByRole('radio').first().click();
        await expect(page.getByTestId('option-area')).toHaveAttribute('data-missing', 'false');
      } else {
        sawPlain = true;
        await expect(page.getByRole('radiogroup')).toHaveCount(0);
        await expect(add).toBeEnabled();
      }
    }
    test.info().annotations.push({ type: 'coverage', description: `options=${sawOptions} plain=${sawPlain}` });
  });
  test('material options are chosen, priced and labelled in both languages', async ({ page }) => {
    await page.goto('/pre-order');
    const hrefs = await page.locator('a[href^="/products/"]').evaluateAll((els) =>
      els.map((e) => e.getAttribute('href') as string)
    );
    let found = false;
    for (const href of hrefs) {
      await page.goto(href);
      const pelikat = page.getByRole('radio', { name: /Kain Pelikat/ });
      if ((await pelikat.count()) === 0) continue;
      found = true;

      await expect(page.getByRole('radio', { name: /Kain Batik/ })).toBeVisible();
      await expect(page.getByRole('button', { name: '+ Add to Cart' })).toBeDisabled();

      await pelikat.click();
      await expect(pelikat).toHaveAttribute('aria-checked', 'true');
      await expect(page.getByTestId('product-price')).toHaveText(/^RM\s*\d+/);
      await expect(page.getByRole('button', { name: '+ Add to Cart' })).toBeEnabled();

      await page.getByRole('button', { name: 'EN / BM' }).click();
      await expect(page.getByRole('radiogroup', { name: 'Pilihan' })).toBeVisible();
      await expect(page.getByRole('radio', { name: /Kain Pelikat/ })).toHaveAttribute('aria-checked', 'true');
      break;
    }
    test.skip(!found, 'No product with Kain Batik / Kain Pelikat options in this data set');
  });
});
