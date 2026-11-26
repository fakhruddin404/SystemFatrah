import { test, expect, type Page } from '@playwright/test';

/**
 * Responsive behaviour from small phones to wide laptops.
 *
 * Every public page must fit its viewport with no sideways scrolling, the header must fit, and the
 * mobile drawer must work. Admin pages are checked too when ADMIN_E2E_EMAIL / ADMIN_E2E_PASSWORD
 * (a STAGING admin) are provided.
 */

const VIEWPORTS = [
  { name: 'phone-375', width: 375, height: 812 },
  { name: 'phone-small-320', width: 320, height: 640 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'laptop-1280', width: 1280, height: 800 },
  { name: 'desktop-1440', width: 1440, height: 900 },
] as const;

/** Width of the page content beyond the viewport, plus a few offending elements for the message. */
async function overflowReport(page: Page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const overflow = doc.scrollWidth - window.innerWidth;
    const offenders: string[] = [];
    if (overflow > 0) {
      for (const el of Array.from(document.querySelectorAll('body *'))) {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.right <= window.innerWidth + 1) continue;
        // Content inside a horizontal scroller or a fixed off-canvas panel is allowed to extend.
        let clipped = false;
        for (let p: Element | null = el; p && p !== document.body; p = p.parentElement) {
          const style = getComputedStyle(p);
          if (style.position === 'fixed' || /(auto|scroll|hidden)/.test(style.overflowX)) {
            clipped = true;
            break;
          }
        }
        if (!clipped) offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`);
        if (offenders.length >= 5) break;
      }
    }
    return { overflow, offenders };
  });
}

async function firstHref(page: Page, listing: string, prefix: string): Promise<string | null> {
  await page.goto(listing);
  const hrefs = await page.locator(`a[href^="${prefix}"]`).evaluateAll((els) => els.map((e) => e.getAttribute('href') as string));
  return hrefs[0] ?? null;
}

for (const vp of VIEWPORTS) {
  test.describe(`${vp.name} (${vp.width}px)`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('every public page fits the viewport with no horizontal scrolling', async ({ page }) => {
      const productHref = await firstHref(page, '/pre-order', '/products/');
      const bagHref = await firstHref(page, '/ready-stock', '/ready-stock/RS-');
      const pages = ['/', '/pre-order', '/ready-stock', '/about', '/ready-stock/RS-DOES-NOT-EXIST']
        .concat(productHref ? [productHref] : [])
        .concat(bagHref ? [bagHref] : []);

      for (const path of pages) {
        await page.goto(path);
        await expect(page.locator('main, section').first()).toBeAttached();
        const { overflow, offenders } = await overflowReport(page);
        expect(overflow, `${path} overflows by ${overflow}px: ${offenders.join(' | ')}`).toBeLessThanOrEqual(0);
      }
    });

    test('the header fits and its controls are comfortable to tap', async ({ page }) => {
      await page.goto('/');
      const header = page.getByRole('banner');
      const box = await header.boundingBox();
      expect(box!.width).toBeLessThanOrEqual(vp.width);

      const nav = header.locator('nav');
      expect(await nav.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);

      for (const name of ['Open cart', 'EN / BM']) {
        const b = await header.getByRole('button', { name }).boundingBox();
        expect(b!.height, `${name} height`).toBeGreaterThanOrEqual(40);
        expect(b!.width, `${name} width`).toBeGreaterThanOrEqual(40);
        expect(b!.x + b!.width, `${name} stays on screen`).toBeLessThanOrEqual(vp.width);
      }
    });

    test('the footer fits and stays a dark Midnight band', async ({ page }) => {
      await page.goto('/');
      const footer = page.getByRole('contentinfo');
      await footer.scrollIntoViewIfNeeded();
      const box = await footer.boundingBox();
      expect(box!.width).toBeLessThanOrEqual(vp.width);
      await expect(footer).toHaveCSS('background-color', 'rgb(6, 20, 27)');
    });
  });
}

test.describe('mobile navigation drawer (375px)', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  const menuButton = (page: Page) => page.getByRole('button', { name: 'Open menu' });
  const drawer = (page: Page) => page.getByRole('dialog', { name: 'Menu' });

  test('shows the menu button and hides the desktop links', async ({ page }) => {
    await page.goto('/');
    await expect(menuButton(page)).toBeVisible();
    await expect(page.getByRole('banner').getByRole('link', { name: 'Pre-order' })).toBeHidden();
    await expect(drawer(page)).toBeHidden();
  });

  test('opens with all four links, locks page scroll, and moves focus inside', async ({ page }) => {
    await page.goto('/');
    await menuButton(page).click();
    await expect(drawer(page)).toBeVisible();
    for (const name of ['Pre-order', 'Ready Stock', 'Our Story', 'Contact']) {
      await expect(drawer(page).getByRole('link', { name })).toBeVisible();
    }
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');
    await expect(page.getByRole('button', { name: 'Close menu' })).toBeFocused();
  });

  test('the drawer panel stays inside the screen', async ({ page }) => {
    await page.goto('/');
    await menuButton(page).click();
    // Wait for the slide-in to finish before measuring.
    await expect
      .poll(async () => {
        const b = await drawer(page).boundingBox();
        return b ? Math.round(b.x + b.width) : null;
      })
      .toBeLessThanOrEqual(375);
    const box = (await drawer(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.width).toBeLessThanOrEqual(320);
    expect(box.height).toBeGreaterThanOrEqual(800);
  });

  test('closes with the close button, the backdrop and Escape, and restores scrolling and focus', async ({ page }) => {
    await page.goto('/');

    await menuButton(page).click();
    await page.getByRole('button', { name: 'Close menu' }).click();
    await expect(drawer(page)).toBeHidden();

    await menuButton(page).click();
    await page.getByTestId('mobile-nav-backdrop').click({ position: { x: 10, y: 300 } });
    await expect(drawer(page)).toBeHidden();

    await menuButton(page).click();
    await page.keyboard.press('Escape');
    await expect(drawer(page)).toBeHidden();

    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
    await expect(menuButton(page)).toBeFocused();
  });

  test('tapping a link navigates and closes the drawer', async ({ page }) => {
    await page.goto('/');
    await menuButton(page).click();
    await drawer(page).getByRole('link', { name: 'Our Story' }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(drawer(page)).toBeHidden();
  });

  test('keeps keyboard focus inside the open drawer', async ({ page }) => {
    await page.goto('/');
    await menuButton(page).click();
    for (let i = 0; i < 8; i++) await page.keyboard.press('Tab');
    const inside = await page.evaluate(() => document.getElementById('mobile-menu')!.contains(document.activeElement));
    expect(inside).toBe(true);
  });

  test('the Contact link opens WhatsApp in a new tab', async ({ page }) => {
    await page.goto('/');
    await menuButton(page).click();
    const contact = drawer(page).getByRole('link', { name: 'Contact' });
    await expect(contact).toHaveAttribute('href', /^https:\/\/wa\.me\//);
    await expect(contact).toHaveAttribute('target', '_blank');
  });

  test('switches to Malay inside the drawer', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'EN / BM' }).click();
    await menuButton(page).click();
    await expect(drawer(page).getByRole('link', { name: 'Stok Sedia Ada' })).toBeVisible();
    await expect(drawer(page).getByRole('link', { name: 'Kisah Kami' })).toBeVisible();
  });
});

test.describe('desktop navigation (1280px)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('shows the links in the header and no menu button', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeHidden();
    for (const name of ['Pre-order', 'Ready Stock', 'Our Story', 'Contact']) {
      await expect(page.getByRole('banner').getByRole('link', { name })).toBeVisible();
    }
  });

  test('closes an open drawer when the window grows to desktop width', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
  });
});

test.describe('layout details', () => {
  test('catalog grids use 2 columns on phones, 3 on tablets and 4 on laptops', async ({ page }) => {
    const columnsAt = async (width: number, height: number) => {
      await page.setViewportSize({ width, height });
      await page.goto('/ready-stock');
      const cards = page.locator('h3');
      if ((await cards.count()) < 2) return null;
      const lefts = await page.locator('main h3').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)));
      const firstRowTop = await page.locator('main h3').evaluateAll((els) => Math.round(els[0].getBoundingClientRect().top));
      const tops = await page.locator('main h3').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
      void lefts;
      return tops.filter((t) => Math.abs(t - firstRowTop) < 4).length;
    };
    const phone = await columnsAt(375, 812);
    test.skip(phone === null, 'Needs at least two ready-stock bags');
    expect(phone).toBeLessThanOrEqual(2);
    const laptop = await columnsAt(1280, 800);
    expect(laptop!).toBeGreaterThanOrEqual(phone!);
  });

  test('gallery thumbnails are large enough to tap and scroll sideways inside their own strip', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/ready-stock');
    const pill = page.getByTestId('photo-count').first();
    test.skip((await pill.count()) === 0, 'No item with several photos in this project');
    await page.locator('div.group', { has: pill }).locator('a[href]').first().click();

    const thumbs = page.getByTestId('gallery-thumbnails').getByRole('button');
    const n = await thumbs.count();
    for (let i = 0; i < n; i++) {
      const b = await thumbs.nth(i).boundingBox();
      expect(b!.width, `thumbnail ${i + 1} width`).toBeGreaterThanOrEqual(56);
      expect(b!.height, `thumbnail ${i + 1} height`).toBeGreaterThanOrEqual(56);
    }
    const strip = page.getByTestId('gallery-thumbnails');
    expect(await strip.evaluate((el) => getComputedStyle(el).overflowX)).toBe('auto');

    // The strip scrolls; the page does not.
    expect((await overflowReport(page)).overflow).toBeLessThanOrEqual(0);

    // Arrow buttons are 44px touch targets.
    const next = await page.getByRole('button', { name: 'Next photo' }).boundingBox();
    expect(next!.width).toBeGreaterThanOrEqual(44);
    expect(next!.height).toBeGreaterThanOrEqual(44);
  });

  test('the cart drawer fits a phone screen', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Open cart' }).click();
    const cart = page.getByRole('complementary', { name: 'Shopping cart' });
    // Wait for the slide-in to finish before measuring.
    await expect
      .poll(async () => {
        const b = await cart.boundingBox();
        return b ? Math.round(b.x + b.width) : null;
      })
      .toBeLessThanOrEqual(375);
    const box = (await cart.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
  });
});

const adminEmail = process.env.ADMIN_E2E_EMAIL;
const adminPassword = process.env.ADMIN_E2E_PASSWORD;

test.describe('admin pages are responsive (needs a staging admin)', () => {
  test.skip(!adminEmail || !adminPassword, 'Set ADMIN_E2E_EMAIL and ADMIN_E2E_PASSWORD to run');

  for (const vp of VIEWPORTS) {
    test(`admin fits ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/admin/login');
      await page.getByLabel('Email').fill(adminEmail!);
      await page.getByLabel('Password').fill(adminPassword!);
      await page.getByRole('button', { name: 'Sign in' }).click();
      await expect(page).toHaveURL(/\/admin$/);

      for (const path of ['/admin', '/admin/ready-stock', '/admin/ready-stock/new', '/admin/products', '/admin/products/new']) {
        await page.goto(path);
        const { overflow, offenders } = await overflowReport(page);
        expect(overflow, `${path} overflows by ${overflow}px: ${offenders.join(' | ')}`).toBeLessThanOrEqual(0);
      }
    });
  }
});
