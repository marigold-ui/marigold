#!/usr/bin/env tsx
// Pre-compute prop-table data from all MDX <AutoTypeTable> references and
// write to .registry/props.json — one type-checker pass at build time so the
// TypeScript compiler stays out of the Next.js bundle.
import type { DocEntry } from 'fumadocs-typescript';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { autoTypeTableTransform } from '../lib/auto-type-table-transform';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');
const REPO_ROOT = path.resolve(rootDir, '..');
const TSCONFIG_PATH = path.join(REPO_ROOT, 'tsconfig.json');
// Cache lives under .next/cache/ so Vercel preserves it across deploys.
// `.registry/` is gitignored and wiped on each build → would always be cold.
const CACHE_ROOT = path.join(rootDir, '.next', 'cache', 'fumadocs-typescript');
const LOCKFILE = path.join(REPO_ROOT, 'pnpm-lock.yaml');
const OUT_FILE = path.join(rootDir, '.registry', 'props.json');
const CONTENT_DIR = path.join(rootDir, 'content');
// theme-rui's `declare module '@marigold/components'` block, as its build
// ships it. It fills the `variant`/`size` interfaces, so the tables list the
// theme's values instead of a bare `string & {}`. Read from `dist`, which
// turbo restores on a cache hit (the generated copy in `src` it does not).
const AUGMENTATION_FILE = path.join(
  REPO_ROOT,
  'themes/theme-rui/dist/augmentation.d.mts'
);
const VARIANTS_MODULE = path.join(
  REPO_ROOT,
  'packages/components/src/variants'
);

type Pkg = 'components' | 'system';

interface Ref {
  path: string;
  name: string;
  package: Pkg;
}

export interface PropTableEntry extends Ref {
  entries: DocEntry[];
}

const ATT_REGEX = /<AutoTypeTable\s+([^>]+?)\/?\s*>/g;

const resolveComponentPath = ({ path: componentPath, package: pkg }: Ref) => {
  const baseDir = path.join(REPO_ROOT, `packages/${pkg}/src`);
  const isBare = !componentPath.includes('/');

  // System package paths live under packages/system/src/components/*.
  const resolved =
    pkg === 'system' && !componentPath.startsWith('components/')
      ? `components/${componentPath}`
      : componentPath;

  if (resolved.endsWith('.tsx') || resolved.endsWith('.ts'))
    return path.join(baseDir, resolved);
  // Bare component names → folder containing same-named file (Button/Button.tsx).
  // Nested paths → file at the path (Radio/RadioGroup.tsx, components/Formatters/DateFormat.tsx).
  const withoutExt = isBare
    ? path.join(baseDir, resolved, componentPath)
    : path.join(baseDir, resolved);
  // A referenced type can live in a plain `.ts` module. Fall back to it only
  // when it is there, so a missing file reports the `.tsx` the author meant.
  return existsSync(`${withoutExt}.ts`) && !existsSync(`${withoutExt}.tsx`)
    ? `${withoutExt}.ts`
    : `${withoutExt}.tsx`;
};

// fumadocs-typescript keys its cache on the component source file, not on the
// `.d.ts` files the props are inherited from. So a dependency bump that changes
// an inherited prop set leaves every untouched component serving its pre-bump
// props — `keyboardNavigationBehavior` went missing from `<Table>` this way when
// react-aria-components moved 1.19 → 1.20 without `Table.tsx` changing.
// Salting the directory with the lockfile hash retires the cache whenever a
// dependency moves, and prunes the generations it replaces so the Vercel cache
// does not grow without bound.
const resolveCacheDir = async () => {
  const lockfile = await fs.readFile(LOCKFILE, 'utf-8');
  const hash = createHash('sha256').update(lockfile).digest('hex').slice(0, 12);
  const dir = path.join(CACHE_ROOT, hash);

  // Removes superseded generations, and also the loose entry files the
  // unsalted cache used to write straight into CACHE_ROOT.
  const stale = await fs.readdir(CACHE_ROOT).catch((): string[] => []);
  await Promise.all(
    stale
      .filter(entry => entry !== hash)
      .map(entry =>
        fs.rm(path.join(CACHE_ROOT, entry), { recursive: true, force: true })
      )
  );

  return dir;
};

const findMdxFiles = async (dir: string): Promise<string[]> => {
  const out: string[] = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('_') || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await findMdxFiles(full)));
    else if (entry.isFile() && entry.name.endsWith('.mdx')) out.push(full);
  }
  return out;
};

const parseAttrs = (raw: string) => {
  const out: Partial<Record<keyof Ref, string>> = {};
  const attrRegex = /(path|name|package)=["']([^"']+)["']/g;
  let m: RegExpExecArray | null;
  while ((m = attrRegex.exec(raw))) {
    out[m[1] as keyof Ref] = m[2];
  }
  return out;
};

const findReferences = async (mdxFiles: string[]) => {
  const seen = new Map<string, Ref>();
  for (const file of mdxFiles) {
    const content = await fs.readFile(file, 'utf-8');
    let m: RegExpExecArray | null;
    ATT_REGEX.lastIndex = 0;
    while ((m = ATT_REGEX.exec(content))) {
      const attrs = parseAttrs(m[1]);
      if (!attrs.path || !attrs.name) continue;
      const pkg = (attrs.package as Pkg | undefined) ?? 'components';
      const ref: Ref = { path: attrs.path, name: attrs.name, package: pkg };
      const key = `${pkg}:${ref.path}:${ref.name}`;
      if (!seen.has(key)) seen.set(key, ref);
    }
  }
  return seen;
};

// The generator's program holds only the documented file and what it imports,
// so the augmentation is put on top of that file, aimed at the module that
// declares the interfaces. Aimed at `@marigold/components` it only reaches them
// through that entry's `export *`, which needs the whole entry in the program
// and changes how every other type in the tables is printed. Being part of
// the source the cache keys on, new theme values also retire the cache.
const loadAugmentation = async () => {
  const augmentation = await fs
    .readFile(AUGMENTATION_FILE, 'utf-8')
    .catch(() => {
      throw new Error(
        `${path.relative(REPO_ROOT, AUGMENTATION_FILE)} is missing. Build theme-rui first (pnpm build).`
      );
    });
  return augmentation
    .replace(
      "declare module '@marigold/components'",
      `declare module '${VARIANTS_MODULE}'`
    )
    .replace(/^export \{\};$/m, '');
};

const buildTypes = async () => {
  console.log('🧬 Building prop tables...');
  const start = Date.now();
  const header = await loadAugmentation();

  // fumadocs-typescript is ESM-only; tsx runs this script in CJS mode by
  // default, so a static import would crash. Dynamic import works.
  const fumaTs = await import('fumadocs-typescript');
  const generator = fumaTs.createGenerator({
    tsconfigPath: TSCONFIG_PATH,
    cache: fumaTs.createFileSystemGeneratorCache(await resolveCacheDir()),
  });

  const mdxFiles = await findMdxFiles(CONTENT_DIR);
  const refs = await findReferences(mdxFiles);
  console.log(
    `  Scanned ${mdxFiles.length} MDX files, found ${refs.size} unique <AutoTypeTable> reference${refs.size === 1 ? '' : 's'}`
  );

  const out: Record<string, PropTableEntry> = {};
  let succeeded = 0;
  let failed = 0;

  for (const [key, ref] of refs) {
    try {
      const filePath = resolveComponentPath(ref);
      const source = await fs.readFile(filePath, 'utf-8');
      const docs = await generator.generateDocumentation(
        { path: filePath, content: `${source}\n${header}` },
        ref.name,
        { transform: autoTypeTableTransform }
      );
      if (docs.length === 0) {
        throw new Error(`${ref.name} in ${filePath} doesn't exist`);
      }
      const entries = docs.flatMap(d => d.entries);
      out[key] = { ...ref, entries };
      succeeded++;
    } catch (err) {
      console.warn(`  ✗ ${key}: ${err instanceof Error ? err.message : err}`);
      failed++;
    }
  }

  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  await fs.writeFile(OUT_FILE, JSON.stringify(out));

  const ms = Date.now() - start;
  console.log(
    `🧬 Built ${succeeded} prop table${succeeded === 1 ? '' : 's'} in ${(ms / 1000).toFixed(1)}s${failed ? ` (${failed} failed)` : ''} → ${path.relative(rootDir, OUT_FILE)}`
  );
};

buildTypes().catch(err => {
  console.error(err);
  process.exit(1);
});
