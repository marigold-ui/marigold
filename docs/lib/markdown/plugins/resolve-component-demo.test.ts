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

  // Prettier wraps an import with many names over several lines.
  it('comments out every line of a wrapped docs-only import', () => {
    const source = [
      'import {',
      '  venues,',
      '  organizers,',
      "} from '@/lib/data/venues';",
      'import {',
      '  Button,',
      '  Table,',
      "} from '@marigold/components';",
    ].join('\n');

    expect(markDocsOnlyImports(source)).toBe(
      [
        '// docs only: import {',
        '// docs only:   venues,',
        '// docs only:   organizers,',
        "// docs only: } from '@/lib/data/venues';",
        'import {',
        '  Button,',
        '  Table,',
        "} from '@marigold/components';",
      ].join('\n')
    );
  });

  it('leaves side-effect imports alone and keeps reading after them', () => {
    const source = [
      "import '@/styles/demo.css';",
      "import { venues } from '@/lib/data/venues';",
    ].join('\n');

    expect(markDocsOnlyImports(source)).toBe(
      [
        "import '@/styles/demo.css';",
        "// docs only: import { venues } from '@/lib/data/venues';",
      ].join('\n')
    );
  });
});
