import { expect, test } from '@chromatic-com/playwright';
import type { Page } from '@playwright/test';
import { globSync } from 'node:fs';
import path from 'node:path';
import { today } from './today';

const examplesDir = path.join(__dirname, '../app/(examples)/examples');

const mobile = { width: 390, height: 844 };
const desktop = { width: 1440, height: 900 };

/** Every `page.tsx` below `examples/`, so a new example needs no edit here. */
const routes = globSync('**/page.tsx', { cwd: examplesDir })
  .map(file => path.posix.join('/examples', path.dirname(file)))
  .sort();

/**
 * Turns `/examples/users/[id]` into a real address by following the first
 * matching link on `/examples/users`, so no id is repeated here.
 */
const resolveRoute = async (page: Page, route: string) => {
  const dynamic = route.indexOf('/[');
  if (dynamic === -1) return route;

  const pattern = new RegExp(`^${route.replace(/\[[^\]]+\]/g, '[^/?#]+')}$`);
  await page.goto(route.slice(0, dynamic), { waitUntil: 'networkidle' });
  const hrefs = await page
    // A `Table.Row` with `href` is not an `<a>`, it carries `data-href`.
    .locator('a[href], [data-href]')
    .evaluateAll(links =>
      links.map(
        link => link.getAttribute('href') ?? link.getAttribute('data-href')!
      )
    );
  const href = hrefs.find(href => pattern.test(href));

  if (!href) {
    throw new Error(
      `No link to ${route} on ${route.slice(0, dynamic)}, so the page cannot be opened.`
    );
  }
  return href;
};

/** Waits until the page has stopped changing size after load. */
const settle = async (page: Page) => {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  // A table overflows for a frame until `Scrollable` has measured itself.
  await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    let width = -1;
    let stable = 0;
    while (stable < 10) {
      await frame();
      const next = document.documentElement.scrollWidth;
      stable = next === width ? stable + 1 : 0;
      width = next;
    }
  });
};

/** Works around two things that Chromatic would otherwise render wrong. */
const prepareSnapshot = async (page: Page) => {
  // Chromatic freezes scroll-driven animations at their last frame, which fades
  // the edge of every table. Same fix as in `.storybook/styles.css`.
  await page.addStyleTag({
    content:
      '.ui-scroll-mask-x, .ui-scroll-mask-y { animation: none !important; }',
  });
  // Chromatic copies the CSS rules from the browser, and Chrome returns an empty
  // `background` when the shorthand uses a variable, so a primary Button loses
  // its fill. Chromatic keeps the original CSS file when it can't read the rules.
  await page.evaluate(() => {
    for (const key of ['rules', 'cssRules']) {
      Object.defineProperty(CSSStyleSheet.prototype, key, {
        get: () => {
          throw new Error('Hidden from Chromatic');
        },
      });
    }
  });
};

for (const route of routes) {
  test(route, async ({ page }) => {
    await page.clock.setFixedTime(today);
    await page.setViewportSize(mobile);
    const url = await resolveRoute(page, route);

    const errors: string[] = [];
    page.on('pageerror', error => errors.push(`Uncaught: ${error.message}`));
    page.on('console', message => {
      if (message.type() !== 'error') return;
      errors.push(`Logged: ${message.text()} (${message.location().url})`);
    });

    const response = await page.goto(url);
    expect(response?.status(), `status of ${url}`).toBe(200);
    await settle(page);

    const { scrollWidth, innerWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect
      .soft(scrollWidth, `${url} scrolls sideways at ${mobile.width}px`)
      .toBeLessThanOrEqual(innerWidth);

    // The Chromatic fixture archives the page as it is when the test ends.
    await page.setViewportSize(desktop);
    await settle(page);
    await prepareSnapshot(page);

    expect.soft(errors, `${url} logged errors`).toEqual([]);
  });
}
