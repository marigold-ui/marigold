#!/usr/bin/env node
/**
 * Typechecks a scratch app against the packed tarballs of `@marigold/components`
 * and `@marigold/theme-rui`, installed the way an app installs them.
 *
 * The repo's own type tests (themes/theme-rui/test/variant-types) read the
 * built `dist` through `paths`, so they never see what only a real install
 * exercises: the `files` list, the `exports` conditions, the
 * `/// <reference>` banner in `.d.mts` and `.d.cts`, and nodenext resolution.
 * A break there would only show up in a consumer app.
 *
 * Each resolution mode is a separate program, ESM and CJS too, because a
 * module augmentation applies to the whole program: one file that loads it
 * would hide another file that does not.
 *
 * Needs `pnpm build` first, and network for the app's third-party deps.
 * Run locally: `pnpm check:packed-types` (KEEP=1 keeps the scratch app).
 */
import { execFileSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tsc = join(root, 'node_modules/typescript/bin/tsc');
const rootPkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

// `@marigold/system` and `@marigold/types` are packed but the app does not
// depend on them: it gets them through components and the theme, as apps do.
const packages = {
  '@marigold/types': 'packages/types',
  '@marigold/system': 'packages/system',
  '@marigold/components': 'packages/components',
  '@marigold/theme-rui': 'themes/theme-rui',
};
const direct = ['@marigold/components', '@marigold/theme-rui'];

const run = (cmd, args, cwd) =>
  execFileSync(cmd, args, {
    cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
  }).toString();

const app = mkdtempSync(join(tmpdir(), 'marigold-packed-types-'));
const tarballs = join(app, 'tarballs');
mkdirSync(tarballs);

// `pnpm pack` turns `workspace:*` into the real versions.
const spec = {};
for (const [name, dir] of Object.entries(packages)) {
  const before = new Set(readdirSync(tarballs));
  run('pnpm', ['pack', '--pack-destination', tarballs], join(root, dir));
  const [file] = readdirSync(tarballs).filter(f => !before.has(f));
  spec[name] = `file:./tarballs/${file}`;
}

// Overrides so a dependency on, say, `@marigold/system@18.7.0` takes the
// tarball and not that version from the registry.
writeFileSync(
  join(app, 'package.json'),
  JSON.stringify(
    {
      private: true,
      dependencies: {
        ...Object.fromEntries(direct.map(name => [name, spec[name]])),
        react: rootPkg.dependencies.react,
        'react-dom': rootPkg.dependencies['react-dom'],
        '@types/react': rootPkg.dependencies['@types/react'],
        '@types/react-dom': rootPkg.dependencies['@types/react-dom'],
      },
      overrides: {
        ...Object.fromEntries(direct.map(name => [name, `$${name}`])),
        '@marigold/system': spec['@marigold/system'],
        '@marigold/types': spec['@marigold/types'],
      },
    },
    null,
    2
  )
);
console.log('📦 Installing the packed tarballs into a scratch app…');
run(
  'npm',
  [
    'install',
    '--no-audit',
    '--no-fund',
    '--ignore-scripts',
    '--loglevel=error',
  ],
  app
);

const errors = [];

// Two copies of a package would hold two sets of interfaces, and the theme
// could fill the one the props do not read. Counts whole paths, because a
// nested copy has the same package name as the top-level one.
const installed = [
  ...new Set(
    run('npm', ['ls', '--all', '--parseable', ...Object.keys(packages)], app)
      .split('\n')
      .filter(Boolean)
  ),
];
for (const name of Object.keys(packages)) {
  const count = installed.filter(p =>
    p.endsWith(`node_modules/${name}`)
  ).length;
  if (count !== 1) {
    errors.push(`${name} is installed ${count} times, expected once.`);
  }
}

const helpers = `
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;
type Expect<T extends true> = T;
// The literal members of an open prop type. Every string extends
// \`string & {}\`, so checking against the prop itself always passes.
type Literals<T> = T extends string ? (string extends T ? never : T) : never;
`;

// The theme's values reach the interfaces and the props, and any other string
// is still accepted.
const withTheme = entry => `
import type { ButtonProps, ButtonVariants, TableSizes } from '@marigold/components';
import '${entry}';
${helpers}
export type Checks = [
  Expect<Equal<'primary' extends keyof ButtonVariants ? true : false, true>>,
  Expect<Equal<'compact' extends keyof TableSizes ? true : false, true>>,
  Expect<Equal<'primary' extends Literals<ButtonProps['variant']> ? true : false, true>>,
];
export const open: ButtonProps['variant'] = 'not-a-theme-value';
`;

// Installed but not imported, the theme adds nothing.
const noTheme = `
import type { ButtonProps, ButtonVariants } from '@marigold/components';
${helpers}
export type Checks = [Expect<Equal<keyof ButtonVariants, never>>];
export const open: ButtonProps['variant'] = 'anything';
`;

// No `node16` program: our apps use `bundler`, so we do not support TypeScript's
// `node16` resolution. It would fail here, because `@marigold/types` ships `.ts`
// source that re-exports the ESM-only `type-fest`, which `node16` cannot
// `require`. `nodenext` can, and covers the `require` condition.
const programs = [
  [
    'nodenext-esm',
    'nodenext',
    'nodenext',
    'mts',
    withTheme('@marigold/theme-rui'),
  ],
  [
    'nodenext-cjs',
    'nodenext',
    'nodenext',
    'cts',
    withTheme('@marigold/theme-rui'),
  ],
  ['bundler', 'esnext', 'bundler', 'ts', withTheme('@marigold/theme-rui')],
  [
    'appearances-esm',
    'nodenext',
    'nodenext',
    'mts',
    withTheme('@marigold/theme-rui/appearances'),
  ],
  [
    'appearances-cjs',
    'nodenext',
    'nodenext',
    'cts',
    withTheme('@marigold/theme-rui/appearances'),
  ],
  ['no-theme', 'esnext', 'bundler', 'ts', noTheme],
];

for (const [name, module, moduleResolution, ext, source] of programs) {
  const dir = join(app, name);
  mkdirSync(dir);
  writeFileSync(join(dir, `index.${ext}`), source);
  writeFileSync(
    join(dir, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        module,
        moduleResolution,
        target: 'es2022',
        lib: ['es2022', 'dom'],
        jsx: 'react-jsx',
        strict: true,
        noEmit: true,
        // As most apps have it. The checks above still fail when the values
        // do not arrive, only errors inside third-party .d.ts are skipped.
        skipLibCheck: true,
      },
      files: [`index.${ext}`],
    })
  );
  try {
    run('node', [tsc, '-p', dir], app);
    console.log(`  ✓ ${name}`);
  } catch (err) {
    console.log(`  ✗ ${name}`);
    errors.push(`${name}:\n${err.stdout?.toString() || err.message}`);
  }
}

if (process.env.KEEP) {
  console.log(`Scratch app kept at ${app}`);
} else {
  rmSync(app, { recursive: true, force: true });
}

if (errors.length) {
  console.error(`\n❌ The packed packages do not typecheck in an app:\n`);
  for (const e of errors) console.error(`- ${e}`);
  process.exit(1);
}
console.log('✅ The packed packages typecheck in an app.');
