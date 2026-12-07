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

  test('warns on the complementary landmark named Sidebar', () => {
    const source = `const a = screen.getByRole('complementary', { name: 'Sidebar' });
const b = await page.getByRole("complementary", { name: /seitenleiste/i });
`;
    const warnings = warningsOf(
      v19TestQueries.apply(source, 'e2e/nav.spec.ts')
    );
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain("'complementary'");
    expect(warnings[0]).toContain('desktop');
  });

  test('does not warn on a complementary landmark with another name', () => {
    const source = `screen.getByRole('complementary', { name: 'Filters' });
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

  test.each(['src/App.tsx', 'src/drawer.ts', undefined])(
    'ignores files that are not tests (%s)',
    file => {
      const source = `const id = 'drawer-modal';
`;
      expect(warningsOf(v19TestQueries.apply(source, file))).toEqual([]);
    }
  );
});
