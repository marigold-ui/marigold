import { describe, expect, it } from 'vitest';
import { markDocsOnlyImports } from './resolve-component-demo';

describe('markDocsOnlyImports', () => {
  it('comments out imports from the docs app, which do not resolve in an app', () => {
    const source = [
      "import { Table } from '@marigold/components';",
      "import { venues } from '@/lib/data/venues';",
      "import type { Person } from '@/lib/data/people';",
      '',
      'export default () => <Table />;',
    ].join('\n');

    expect(markDocsOnlyImports(source)).toBe(
      [
        "import { Table } from '@marigold/components';",
        "// docs only: import { venues } from '@/lib/data/venues';",
        "// docs only: import type { Person } from '@/lib/data/people';",
        '',
        'export default () => <Table />;',
      ].join('\n')
    );
  });

  it('leaves package and relative imports alone', () => {
    const source = [
      "import { useState } from 'react';",
      "import { Header } from './Header';",
    ].join('\n');

    expect(markDocsOnlyImports(source)).toBe(source);
  });
});
