// @ts-check
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');

const __dirname = fileURLToPath(new URL('.', import.meta.url));

console.log('🎨 Generating appearances data...');

/**
 * Components that share styles with another component.
 * Value is either:
 *   - A string: copy the target component's appearance verbatim.
 *   - An object `{ from, variant?, size? }`: copy from the target, but
 *     override `variant` and/or `size` with a curated subset (and ordering).
 *     Use this when a component reuses another's theme classes but exposes a
 *     narrower public vocabulary or a different default. The picker treats
 *     the first entry in `variant` as the default.
 *
 * @type {Record<string, string | { from: string, variant?: string[], size?: string[] }>}
 */
const sharedAppearances = {
  LinkButton: 'Button',
  // `ButtonGroup` reuses Button's classes but documents only the variants that
  // make sense applied to a whole cluster. `primary`/`destructive`/`link` are
  // dropped (they belong on a single child); `secondary` leads, so it is the
  // picker default.
  ButtonGroup: {
    from: 'Button',
    variant: ['secondary', 'ghost', 'destructive-ghost'],
  },
  ToggleButtonGroup: 'ToggleButton',
  Title: 'Headline',
  ActionMenu: 'Menu',
  // `DateRangePicker` re-exports DatePicker's styles (see DateRangePicker.styles.ts),
  // so it shares the same (empty) variant/size vocabulary.
  DateRangePicker: 'DatePicker',
};

/**
 * Components without their own theme entry that should still appear in the
 * appearances map with empty variant/size arrays. Used for primitives whose
 * appearance is fully controlled by the surrounding container.
 */
const emptyAppearances = ['TextValue'];

/**
 * Slots whose variants belong to a child part, not to the component itself.
 * They are left out of the component's appearance, so the docs don't offer
 * them as values for the component's own `variant` prop. Document them with
 * the child part instead.
 *
 * @type {Record<string, string[]>}
 */
const childPartSlots = {
  // Item variants are set on each `CommandPalette.Item`.
  CommandPalette: ['item'],
};

/**
 * The `variant`/`size` interfaces `@marigold/components` declares (see
 * `packages/components/src/variants.ts`) and where each one takes its values
 * from. The generated `declare module '@marigold/components'` block fills them,
 * so apps get autocomplete for this theme's values.
 *
 * Key: the interface name without its `Variants`/`Sizes` suffix.
 * Value: `{ from, variant?, size? }`. `from` names the appearance to read
 * (defaults to the key). `variant`/`size` either list a curated subset or are
 * `false` to skip values the theme defines for a prop that does not read this
 * interface. Do not set `false` on a prop with no values yet: then the
 * generator throws once the theme adds some, which is the reminder to declare
 * the interface.
 *
 * @type {Record<string, { from?: string, variant?: string[] | false, size?: string[] | false }>}
 */
const typeAugmentations = {
  Accordion: {},
  Badge: {},
  Breadcrumbs: {},
  Button: {},
  // Its `size` reads `ButtonSizes`.
  ButtonGroup: { size: false },
  Card: {},
  Collapsible: {},
  Dialog: {},
  Divider: {},
  Drawer: {},
  FileField: {},
  IconButton: {},
  LegacyTable: {},
  Link: {},
  List: {},
  ListView: {},
  Loader: {},
  // `Menu`'s own props style the trigger, its items carry the rest.
  Menu: { variant: ['default', 'ghost'] },
  MenuItem: {
    from: 'Menu',
    variant: ['destructive', 'default', 'master', 'admin'],
    size: false,
  },
  Panel: {},
  Popover: {},
  ProgressCircle: {},
  SegmentedControl: {},
  SelectList: {},
  Stepper: {},
  Switch: {},
  Table: {},
  // `size` keeps its own `TextSize` scale.
  Text: { size: false },
  ToggleButton: {},
  Tooltip: {},
};

/**
 * Render the module augmentation for `@marigold/components`. Interfaces whose
 * value list is empty are left out: they stay empty and the prop stays `string`.
 */
function renderAugmentation(appearances, declared) {
  // Without an entry the interface stays empty and its prop a plain `string`,
  // and no type test notices.
  for (const name of declared) {
    const prop = name.endsWith('Sizes') ? 'size' : 'variant';
    const entry = typeAugmentations[name.replace(/(Variants|Sizes)$/, '')];
    if (!entry || entry[prop] === false) {
      throw new Error(
        `@marigold/components declares ${name} (packages/components/src/variants.ts), but typeAugmentations has no entry that reads it.`
      );
    }
  }

  const lines = ["declare module '@marigold/components' {"];

  for (const [name, config] of Object.entries(typeAugmentations).sort(
    ([a], [b]) => a.localeCompare(b)
  )) {
    const source = appearances[config.from ?? name];
    if (!source) {
      throw new Error(
        `typeAugmentations.${name} reads appearance "${config.from ?? name}", which does not exist.`
      );
    }

    for (const [prop, suffix] of [
      ['variant', 'Variants'],
      ['size', 'Sizes'],
    ]) {
      if (config[prop] === false) continue;
      const values = config[prop] ?? source[prop];
      const unknown = values.filter(v => !source[prop].includes(v));
      if (unknown.length) {
        throw new Error(
          `typeAugmentations.${name}.${prop} lists ${unknown.join(', ')}, which the theme does not define.`
        );
      }
      if (!values.length) continue;

      // An augmentation of an interface the package does not declare is not
      // an error, it silently creates a new one nothing reads.
      if (!declared.has(`${name}${suffix}`)) {
        throw new Error(
          `typeAugmentations.${name}.${prop}: @marigold/components declares no ${name}${suffix} (packages/components/src/variants.ts).`
        );
      }

      lines.push(`  interface ${name}${suffix} {`);
      for (const value of values)
        lines.push(`    ${JSON.stringify(value)}: true;`);
      lines.push('  }');
    }
  }

  lines.push('}');
  return lines;
}

/**
 * Extract property name keys from a `variants` object literal in a cva() call.
 * Returns `{ variant: string[], size: string[] }`.
 */
function extractVariantKeys(cvaArg) {
  if (!cvaArg || !ts.isObjectLiteralExpression(cvaArg)) {
    return { variant: [], size: [] };
  }

  const variantProp = cvaArg.properties.find(
    p => ts.isPropertyAssignment(p) && p.name.getText() === 'variants'
  );

  if (
    !variantProp ||
    !ts.isPropertyAssignment(variantProp) ||
    !ts.isObjectLiteralExpression(variantProp.initializer)
  ) {
    return { variant: [], size: [] };
  }

  const result = { variant: [], size: [] };

  for (const prop of variantProp.initializer.properties) {
    if (!ts.isPropertyAssignment(prop)) continue;
    const name = prop.name.getText();
    if (name !== 'variant' && name !== 'size') continue;

    if (ts.isObjectLiteralExpression(prop.initializer)) {
      result[name] = prop.initializer.properties
        .filter(p => ts.isPropertyAssignment(p))
        .map(p => {
          const keyNode = p.name;
          if (ts.isStringLiteral(keyNode)) return keyNode.text;
          if (ts.isComputedPropertyName(keyNode)) return keyNode.getText();
          return keyNode.getText();
        });
    }
  }

  return result;
}

/**
 * Find all cva() call expressions in a node (recursively).
 */
function findCvaCalls(node) {
  const calls = [];
  function visit(n) {
    if (
      ts.isCallExpression(n) &&
      ts.isIdentifier(n.expression) &&
      n.expression.text === 'cva'
    ) {
      calls.push(n);
    }
    ts.forEachChild(n, visit);
  }
  visit(node);
  return calls;
}

/**
 * The variant/size interfaces `@marigold/components` declares.
 */
async function readDeclaredInterfaces() {
  const source = await readFile(
    resolve(__dirname, '../../../packages/components/src/variants.ts'),
    'utf-8'
  );
  return new Set(
    [...source.matchAll(/^export interface (\w+)/gm)].map(([, name]) => name)
  );
}

async function main() {
  const stylesDir = resolve(__dirname, '../src/components');
  const dirEntries = await readdir(stylesDir);
  const files = dirEntries
    .filter(f => f.endsWith('.styles.ts'))
    .map(f => join(stylesDir, f));

  /** @type {Record<string, { variant: string[], size: string[] }>} */
  const appearances = {};

  for (const filePath of files) {
    const source = await readFile(filePath, 'utf-8');
    const sourceFile = ts.createSourceFile(
      basename(filePath),
      source,
      ts.ScriptTarget.Latest,
      true
    );

    // Find exported variable declarations (e.g. `export const Button = ...`)
    for (const stmt of sourceFile.statements) {
      if (
        !ts.isVariableStatement(stmt) ||
        !stmt.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)
      ) {
        continue;
      }

      for (const decl of stmt.declarationList.declarations) {
        if (!ts.isIdentifier(decl.name) || !decl.initializer) continue;
        const componentName = decl.name.text;

        // Skip non-component exports (e.g. `buttonBase`)
        if (componentName[0] !== componentName[0].toUpperCase()) continue;

        if (ts.isCallExpression(decl.initializer)) {
          // Single-slot: export const X = cva({...})
          const arg = decl.initializer.arguments[0];
          appearances[componentName] = extractVariantKeys(arg);
        } else if (ts.isObjectLiteralExpression(decl.initializer)) {
          // Multi-slot: export const X = { slot: cva({...}), ... }
          const variantKeys = new Set();
          const sizeKeys = new Set();

          const skipped = childPartSlots[componentName] ?? [];
          const cvaCalls = decl.initializer.properties
            .filter(
              p =>
                !ts.isPropertyAssignment(p) ||
                !skipped.includes(p.name.getText())
            )
            .flatMap(p => findCvaCalls(p));
          for (const call of cvaCalls) {
            const keys = extractVariantKeys(call.arguments[0]);
            for (const k of keys.variant) variantKeys.add(k);
            for (const k of keys.size) sizeKeys.add(k);
          }

          appearances[componentName] = {
            variant: [...variantKeys],
            size: [...sizeKeys],
          };
        }
      }
    }
  }

  // Add shared appearances (components that reuse another component's styles)
  for (const [alias, target] of Object.entries(sharedAppearances)) {
    const targetName = typeof target === 'string' ? target : target.from;
    if (!appearances[targetName]) continue;

    if (typeof target === 'string') {
      appearances[alias] = appearances[targetName];
    } else {
      appearances[alias] = {
        variant: target.variant ?? appearances[targetName].variant,
        size: target.size ?? appearances[targetName].size,
      };
    }
  }

  // Add empty entries for primitives without their own theme entry
  for (const name of emptyAppearances) {
    if (!appearances[name]) {
      appearances[name] = { variant: [], size: [] };
    }
  }

  // Generate TypeScript source file
  const lines = [
    '// Auto-generated by scripts/build-appearances.mjs — DO NOT EDIT',
    "// Run 'pnpm build' in themes/theme-rui to regenerate.",
    '',
    'export const appearances = {',
  ];

  for (const [name, { variant, size }] of Object.entries(appearances).sort(
    ([a], [b]) => a.localeCompare(b)
  )) {
    lines.push(`  ${name}: {`);
    lines.push(
      `    variant: [${variant.map(v => JSON.stringify(v)).join(', ')}],`
    );
    lines.push(`    size: [${size.map(s => JSON.stringify(s)).join(', ')}],`);
    lines.push(`  },`);
  }

  lines.push('};', '', 'export type Appearances = typeof appearances;', '');

  const outFile = resolve(__dirname, '../src/appearances.ts');
  await writeFile(outFile, lines.join('\n'), 'utf-8');

  // Types only: nothing imports it at runtime, so Vitest and Storybook keep
  // working without a build. `tsdown.config.ts` ships it and references it
  // from every entry's declarations. (The declaration bundler drops a
  // type-only import or a reference in the source, which is why it is not
  // wired up from `src/index.ts`.)
  //
  // One copy per module format. The package is not `"type": "module"`, so a
  // `.d.ts` would resolve `@marigold/components` through its `require`
  // condition. An ESM app under node16/nodenext loads the `import` one, and
  // the values would land on a copy of the interfaces it never sees.
  const augmentation = [
    '// Auto-generated by scripts/build-appearances.mjs — DO NOT EDIT',
    "// Run 'pnpm build' in themes/theme-rui to regenerate.",
    '//',
    '// Fills the variant/size interfaces of `@marigold/components`, so apps get',
    "// autocomplete for this theme's values.",
    'export {};',
    '',
    ...renderAugmentation(appearances, await readDeclaredInterfaces()),
    '',
  ];
  for (const ext of ['d.mts', 'd.cts']) {
    await writeFile(
      resolve(__dirname, `../src/augmentation.${ext}`),
      augmentation.join('\n'),
      'utf-8'
    );
  }

  console.log(
    `✅ Generated appearances for ${Object.keys(appearances).length} components → src/appearances.ts, src/augmentation.d.{mts,cts}`
  );
}

main().catch(err => {
  console.error('Failed to generate appearances:', err);
  process.exit(1);
});
