import AxeBuilder from '@axe-core/playwright';
import { type Page, expect, test } from '@playwright/test';
import { globSync } from 'node:fs';
import path from 'node:path';
import { knownIssues } from './known-issues';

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

/** Serious and critical axe violations, split into new ones and known ones. */
const checkAccessibility = async (page: Page, route: string) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const problems: string[] = [];
  const known = new Set<string>();

  for (const { id, impact, help, nodes } of violations) {
    if (impact !== 'serious' && impact !== 'critical') continue;

    for (const { html, target } of nodes) {
      const element = page.locator(String(target[0]));
      const candidates = knownIssues.filter(
        issue => issue.rule === id && issue.routes.includes(route)
      );
      let match: string | undefined;
      for (const { name, selector } of candidates) {
        if (await element.evaluate((el, s) => el.matches(s), selector)) {
          match = name;
          break;
        }
      }
      if (match) known.add(match);
      else problems.push(`${impact} ${id}: ${help}\n  ${target}\n  ${html}`);
    }
  }
  return { problems, known };
};

test('finds the example pages', () => {
  expect(routes).toContain('/examples');
});

for (const route of routes) {
  test(route, async ({ page }) => {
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

    // Some controls only exist on one of the two sizes.
    const known = new Set<string>();
    for (const viewport of [mobile, desktop]) {
      await page.setViewportSize(viewport);
      await settle(page);
      const result = await checkAccessibility(page, route);
      result.known.forEach(name => known.add(name));
      expect
        .soft(
          result.problems,
          `${url} has axe violations at ${viewport.width}px`
        )
        .toEqual([]);
    }

    const fixed = knownIssues
      .filter(issue => issue.routes.includes(route) && !known.has(issue.name))
      .map(issue => issue.name);
    expect
      .soft(
        fixed,
        `No longer found on ${route}, remove it from known-issues.ts`
      )
      .toEqual([]);

    expect.soft(errors, `${url} logged errors`).toEqual([]);
  });
}
