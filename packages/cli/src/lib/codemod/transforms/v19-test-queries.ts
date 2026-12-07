import type { Codemod } from '../types.js';

// v19 changed two DOM contracts that app tests query and no typechecker sees:
// - `Drawer` lost `data-testid="drawer-modal"` (DST-1866).
// - The open mobile `Sidebar` is a `dialog` named "Sidebar", no longer a
//   `complementary` landmark with that name (DST-1867). The desktop `aside`
//   kept its name, so a query for it can be right: report, never rewrite.
// String-level on purpose: tests build queries in too many ways (Testing
// Library, Playwright, helpers) for an AST match to be worth it.

const TEST_FILE = /\.(test|spec)\.[cm]?[jt]sx?$/;

const DRAWER_MODAL = /(['"`])drawer-modal\1/;

// `'complementary'`, then within the same call a name of "Sidebar" or its
// German "Seitenleiste", as a string or a regex. The gap is bounded and
// excludes `)` so it stays inside the call and the match stays linear.
const SIDEBAR_LANDMARK =
  /(['"`])complementary\1[^)]{0,200}?(sidebar|seitenleiste)/i;

export const v19TestQueries: Codemod = {
  name: 'v19-test-queries',
  description:
    'report test queries for the drawer-modal test id and the mobile Sidebar landmark',
  apply: (source, path) => {
    if (!path || !TEST_FILE.test(path)) {
      return { kind: 'unchanged', warnings: [] };
    }
    const warnings: string[] = [];
    if (DRAWER_MODAL.test(source)) {
      warnings.push(
        "Drawer: v19 removed `data-testid=\"drawer-modal\"` (DST-1866), so queries for it fail. Find the drawer with `getByRole('dialog', { name: '<title>' })` (guide A2.3)"
      );
    }
    if (SIDEBAR_LANDMARK.test(source)) {
      warnings.push(
        "Sidebar: in v19 the open mobile Sidebar is a dialog (DST-1867), no longer a `'complementary'` landmark named \"Sidebar\". Query it with `getByRole('dialog', { name: 'Sidebar' })`. A query for the desktop sidebar keeps working (guide A2.4)"
      );
    }
    return { kind: 'unchanged', warnings };
  },
};
