import type { Code } from 'mdast';
import type { Node, Parent } from 'unist';
import { visit } from 'unist-util-visit';
import demoRegistry from '../../../.registry/demos.json';
import { MdxJsxElement, getJsxAttr } from './shared';

type DemoRegistry = Record<string, { source: string }>;

// Imports from the docs app (`@/lib/data/venues`, `@/ui/Rectangle`) don't
// resolve in a consumer app. Commenting them out keeps the names readable, so
// an agent sees what the demo needs, without handing it an import that fails.
const DOCS_ONLY_IMPORT = /^import\s.*\sfrom\s+['"]@\/[^'"]*['"];?\s*$/;

export const markDocsOnlyImports = (source: string): string =>
  source
    .split('\n')
    .map(line => (DOCS_ONLY_IMPORT.test(line) ? `// docs only: ${line}` : line))
    .join('\n');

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
