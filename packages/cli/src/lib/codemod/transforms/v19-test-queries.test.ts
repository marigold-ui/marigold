import { warningsOf } from '../test-helpers.js';
import { v19TestQueries } from './v19-test-queries.js';

describe('v19-test-queries', () => {
  test('warns on drawer-modal in a test file', () => {
    const source = `test('opens', () => {
  expect(screen.getByTestId('drawer-modal')).toBeVisible();
});
`;
    const warnings = warningsOf(
      v19TestQueries.apply(source, 'src/Filter.test.tsx')
    );
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('drawer-modal');
    expect(warnings[0]).toContain("getByRole('dialog', { name");
  });

  test.each([
    `screen.getByRole('complementary', { name: 'Sidebar' });`,
    `page.getByRole("complementary", { name: /seitenleiste/i });`,
    'screen.getByRole(`complementary`, { name: t("sidebar") });',
  ])('warns on the complementary landmark named Sidebar: %s', source => {
    const warnings = warningsOf(
      v19TestQueries.apply(source, 'e2e/nav.spec.ts')
    );
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain("'complementary'");
    expect(warnings[0]).toContain('desktop');
  });

  test.each([
    `screen.getByRole('complementary', { name: 'Filters' });`,
    `getByRole('complementary', { name: 'Filters' }); getByText('Sidebar');`,
  ])('does not warn on another complementary landmark: %s', source => {
    expect(
      warningsOf(v19TestQueries.apply(source, 'src/App.test.tsx'))
    ).toEqual([]);
  });

  test.each([
    `queryByTestId("drawer-modal")`,
    'cy.get(`[data-testid="drawer-modal"]`)',
    `cy.get('[data-testid=drawer-modal]')`,
    `getByTestId(/drawer-modal/)`,
  ])('warns on every spelling of drawer-modal: %s', source => {
    expect(
      warningsOf(v19TestQueries.apply(source, 'src/App.test.tsx'))
    ).toHaveLength(1);
  });

  test('does not warn on a longer id that starts with drawer-modal', () => {
    const source = `getByTestId('drawer-modal-footer');
`;
    expect(
      warningsOf(v19TestQueries.apply(source, 'src/App.test.tsx'))
    ).toEqual([]);
  });

  test('reports both findings once per file', () => {
    const source = `getByTestId('drawer-modal'); queryByTestId("drawer-modal");
getByRole('complementary', { name: 'Sidebar' });
`;
    expect(
      warningsOf(v19TestQueries.apply(source, 'src/App.test.jsx'))
    ).toHaveLength(2);
  });

  test.each(['cypress/e2e/drawer.cy.ts', '/app/src/__tests__/Drawer.tsx'])(
    'scans Cypress specs and __tests__ folders (%s)',
    file => {
      const source = `cy.get('[data-testid="drawer-modal"]');
`;
      expect(warningsOf(v19TestQueries.apply(source, file))).toHaveLength(1);
    }
  );

  test.each(['src/App.tsx', 'src/drawer.ts', undefined])(
    'ignores files that are not tests (%s)',
    file => {
      const source = `const id = 'drawer-modal';
`;
      expect(warningsOf(v19TestQueries.apply(source, file))).toEqual([]);
    }
  );
});
