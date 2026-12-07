import type { Code } from 'mdast';
import type { Node, Parent } from 'unist';
import { visit } from 'unist-util-visit';
import demoRegistry from '../../../.registry/demos.json';
import { MdxJsxElement, getJsxAttr } from './shared';

type DemoRegistry = Record<string, { source: string }>;

// Imports from the docs app (`@/lib/data/venues`, `@/ui/Rectangle`) don't
// resolve in a consumer app. Commenting them out keeps the names readable, so
// an agent sees what the demo needs, without handing it an import that fails.
// Prettier wraps an import with many names over several lines, so a statement
// is collected up to the line that names its module, and every line of it is
// commented out. Line by line, without a regex across lines, so it stays linear.
const IMPORT_START = /^import\s/;
const SIDE_EFFECT_IMPORT = /^import\s+['"]/;
const IMPORT_FROM = /\bfrom\s+['"]([^'"]*)['"];?\s*$/;

export const markDocsOnlyImports = (source: string): string => {
  const out: string[] = [];
  let statement: string[] = [];

  for (const line of source.split('\n')) {
    if (statement.length === 0) {
      if (!IMPORT_START.test(line) || SIDE_EFFECT_IMPORT.test(line)) {
        out.push(line);
        continue;
      }
    }

    statement.push(line);
    const from = IMPORT_FROM.exec(line);
    if (!from) continue;

    const docsOnly = from[1].startsWith('@/');
    out.push(...statement.map(l => (docsOnly ? `// docs only: ${l}` : l)));
    statement = [];
  }

  // An import that never names its module is left as it was.
  out.push(...statement);
  return out.join('\n');
};

function getRegistry(): DemoRegistry {
  return demoRegistry as DemoRegistry;
}

export function remarkResolveComponentDemo() {
  const registry = getRegistry();

  return (tree: Node) => {
    visit(
      tree,
      'mdxJsxFlowElement',
      (node: MdxJsxElement, index, parent: Parent | undefined) => {
        if (node.name !== 'ComponentDemo' || !parent || index === undefined)
          return;

        const demoName = getJsxAttr(node, 'name');
        if (!demoName) return;

        const source = registry[demoName]?.source;
        if (source) {
          (parent.children as Node[])[index] = {
            type: 'code',
            lang: 'tsx',
            meta: `title="${demoName}"`,
            value: markDocsOnlyImports(source.trim()),
          } as Code;
        } else {
          parent.children.splice(index, 1);
        }
      }
    );
  };
}
