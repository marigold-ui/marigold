#!/usr/bin/env node
/**
 * Guards tree-shaking of @marigold/components, the property DST-1315 (#5530) built:
 * an app's bundle keeps only the components it imports.
 *
 * It checks what ends up in a bundle, never how big the bundle is, so a component
 * that legitimately grows never trips it (DST-2062). Three checks, run on the built
 * package (`pnpm build` first), bundled the way an app's bundler would see it:
 *
 * 1. Empty import. `import '@marigold/components'` with nothing used must bundle to
 *    nothing. This fails when `"sideEffects": false` is lost, because then every
 *    module's load-time code ends up in every app.
 *
 * 2. Barrel only re-exports. `dist/index.mjs` and `dist/legacy.mjs` may not carry
 *    code of their own. If the build is collapsed into one file again, the barrel
 *    carries all of it and every import pulls in everything.
 *
 * 3. Dependency snapshot. Bundling one export alone pulls in a known set of
 *    component folders, `@marigold/system` modules and npm packages, recorded per
 *    export in
 *    `check-tree-shaking.snapshot.json`. A change to any set fails, e.g. "Card now
 *    pulls in Toast" or "Stack now pulls in motion". This is how load-time code that
 *    drags in an unrelated module is caught, since the bundler keeps a used module's
 *    load-time code. When the change is intended, run with `--update` and commit the
 *    snapshot, so the reviewer sees it in the diff.
 *
 * Run locally: `pnpm build && pnpm check:tree-shaking [--update]`
 */
import { build } from 'esbuild';
import { format, resolveConfig } from 'prettier';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const update = process.argv.includes('--update');
const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, '..');
const pkgDir = resolve(root, 'packages/components');
const distDir = resolve(pkgDir, 'dist');
const systemSrcDir = resolve(root, 'packages/system/src');
const snapshotFile = resolve(scriptDir, 'check-tree-shaking.snapshot.json');
const pkg = JSON.parse(readFileSync(resolve(pkgDir, 'package.json'), 'utf8'));

// What an app provides itself. Everything else, dependencies included, is bundled,
// so a leak through react-aria, motion or react-select shows up too.
const external = Object.keys(pkg.peerDependencies ?? {}).flatMap(name => [
  name,
  `${name}/*`,
]);

// Every ESM entry point the package exports, e.g. "." and "./legacy".
const entries = Object.entries(pkg.exports)
  .map(([subpath, conditions]) => ({
    name: `${pkg.name}${subpath.slice(1)}`,
    file: resolve(pkgDir, conditions.import.default),
  }))
  .filter(({ file }) => file.endsWith('.mjs'));

const missing = entries.filter(({ file }) => !existsSync(file));
if (missing.length > 0) {
  console.error(
    `❌ ${missing.map(m => relative(root, m.file)).join(', ')} not found. ` +
      'Run `pnpm build` first.'
  );
  process.exit(1);
}

// Bundled the way an app's bundler would: minified, everything but React inlined.
const appBuild = {
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'browser',
  minify: true,
  metafile: true,
  logLevel: 'silent',
  absWorkingDir: root,
  external,
};

const bundle = contents =>
  build({
    ...appBuild,
    stdin: { contents, resolveDir: pkgDir, loader: 'js' },
  });

// Files that contributed code to the output, largest first, as absolute paths.
const contributors = (
  result,
  outputs = Object.values(result.metafile.outputs)
) =>
  outputs
    .flatMap(output => Object.entries(output.inputs))
    .filter(([, input]) => input.bytesInOutput > 0)
    .sort(([, a], [, b]) => b.bytesInOutput - a.bytesInOutput)
    .map(([file, input]) => ({
      file: resolve(root, file),
      bytes: input.bytesInOutput,
    }));

// `node_modules/.pnpm/x@1/node_modules/@scope/pkg/dist/a.mjs` -> `@scope/pkg`
const packageOf = file => {
  const [first, second] = file.split('/node_modules/').pop().split('/');
  return first.startsWith('@') ? `${first}/${second}` : first;
};

// `packages/components/dist/Card/Card.mjs` -> `Card`, `dist/hooks.mjs` -> `hooks`
const folderOf = file =>
  relative(distDir, file)
    .split('/')[0]
    .replace(/\.mjs$/, '');

// `packages/system/src/hooks/useClassNames.tsx` -> `hooks/useClassNames`
const systemModuleOf = file =>
  relative(systemSrcDir, file).replace(/\.[cm]?[jt]sx?$/, '');

// The bucket a contributing file is recorded under in the snapshot. A file that
// fits no bucket is an error, so nothing drops out of the snapshot unseen.
//
// `@marigold/system` resolves to its source, not its build: esbuild reads the root
// `tsconfig.json`, whose `paths` map `@marigold/*` to `packages/*/src`. That is
// what makes single system modules visible here. Without those `paths` it would
// bundle `packages/system/dist/index.mjs`, one file, and every export would show
// the same single entry.
const bucketOf = file => {
  if (file.startsWith(distDir + '/'))
    return { kind: 'components', name: folderOf(file) };
  if (file.includes('/node_modules/'))
    return { kind: 'packages', name: packageOf(file) };
  if (file.startsWith(systemSrcDir + '/'))
    return { kind: 'system', name: systemModuleOf(file) };
  return undefined;
};
const kinds = ['components', 'system', 'packages'];

const short = file =>
  file.includes('/node_modules/')
    ? file.split('/node_modules/').pop()
    : relative(root, file);

const listFiles = files =>
  files
    .slice(0, 15)
    .map(({ file, bytes }) => `      ${bytes} B  ${short(file)}`)
    .concat(files.length > 15 ? [`      … and ${files.length - 15} more`] : [])
    .join('\n');

const errors = [];
const snapshot = {};
const unclassified = new Set();

for (const { name, file } of entries) {
  const id = JSON.stringify(file);

  // 1. Empty import.
  const empty = await bundle(`import ${id};`);
  const survivors = contributors(empty);
  if (survivors.length > 0) {
    errors.push(
      `\`import '${name}'\` with nothing used still bundles ` +
        `${empty.outputFiles[0].text.length} B. Something runs at module load ` +
        'instead of being tree-shaken (is `"sideEffects": false` still in ' +
        `package.json?). Code from:\n${listFiles(survivors)}`
    );
  }

  // 2. Barrel only re-exports.
  const names = Object.values(
    (
      await build({
        entryPoints: [file],
        bundle: false,
        write: false,
        format: 'esm',
        metafile: true,
        logLevel: 'silent',
      })
    ).metafile.outputs
  )[0].exports.sort();

  const all = await bundle(`export { ${names.join(', ')} } from ${id};`);
  const fromBarrel = contributors(all).find(c => c.file === file);
  if (fromBarrel) {
    errors.push(
      `${relative(root, file)} carries ${fromBarrel.bytes} B of code itself. ` +
        'The barrel must only re-export, so the build is probably bundled into ' +
        'one file again (check `unbundle` in tsdown.config.ts).'
    );
  }

  // 3. What each export pulls in on its own. One build with one output per
  // export and no code splitting, so each output is what an app importing only
  // that export would get.
  const perExport = await build({
    ...appBuild,
    entryPoints: names.map(exportName => ({ in: exportName, out: exportName })),
    outdir: 'out',
    plugins: [
      {
        name: 'single-export',
        setup(b) {
          b.onResolve({ filter: /.*/ }, args =>
            args.kind === 'entry-point'
              ? { path: args.path, namespace: 'single-export' }
              : undefined
          );
          b.onLoad({ filter: /.*/, namespace: 'single-export' }, args => ({
            contents: `import { ${args.path} } from ${id};\nconsole.log(${args.path});`,
            resolveDir: pkgDir,
            loader: 'js',
          }));
        },
      },
    ],
  });
  const sorted = list => [...new Set(list)].sort();
  snapshot[name] = Object.fromEntries(
    names.map(exportName => {
      const output = Object.values(perExport.metafile.outputs).find(
        o => o.entryPoint === `single-export:${exportName}`
      );
      const deps = Object.fromEntries(kinds.map(kind => [kind, []]));
      for (const { file } of contributors(perExport, [output])) {
        // The generated `import { X } …` stub this output was built from.
        if (file === resolve(root, output.entryPoint)) continue;
        const bucket = bucketOf(file);
        if (bucket) deps[bucket.kind].push(bucket.name);
        else unclassified.add(relative(root, file));
      }
      return [
        exportName,
        Object.fromEntries(kinds.map(kind => [kind, sorted(deps[kind])])),
      ];
    })
  );
}

if (unclassified.size > 0) {
  errors.push(
    'Code from files the snapshot has no bucket for (components, system or ' +
      'packages), so changes to them would go unseen. Add a bucket in ' +
      `\`bucketOf\`:\n${[...unclassified]
        .sort()
        .map(f => `      ${f}`)
        .join('\n')}`
  );
}

const exportCount = Object.values(snapshot).reduce(
  (sum, exports) => sum + Object.keys(exports).length,
  0
);

// A lost `sideEffects` flag or a bundled build changes every export's set, so
// after checks 1 or 2 fail the snapshot would only bury the real cause.
const snapshotUsable = errors.length === 0;

if (snapshotUsable && update) {
  // Format like the commit hook does, so the diff shows only real changes.
  const options = await resolveConfig(snapshotFile);
  writeFileSync(
    snapshotFile,
    await format(JSON.stringify(snapshot, null, 2), {
      ...options,
      filepath: snapshotFile,
    })
  );
  console.log(
    `📝 Wrote the dependencies of ${exportCount} exports to ` +
      `${relative(root, snapshotFile)}.`
  );
} else if (snapshotUsable) {
  const expected = existsSync(snapshotFile)
    ? JSON.parse(readFileSync(snapshotFile, 'utf8'))
    : {};
  const changes = [];
  for (const [entry, exports] of Object.entries(snapshot)) {
    for (const [exportName, actual] of Object.entries(exports)) {
      const before = expected[entry]?.[exportName];
      if (!before) {
        changes.push(`${exportName}: new export, not in the snapshot yet`);
        continue;
      }
      for (const kind of kinds) {
        const was = before[kind] ?? [];
        const added = actual[kind].filter(x => !was.includes(x));
        const removed = was.filter(x => !actual[kind].includes(x));
        if (added.length > 0)
          changes.push(
            `${exportName} now pulls in ${kind} ${added.join(', ')}`
          );
        if (removed.length > 0)
          changes.push(
            `${exportName} no longer pulls in ${kind} ${removed.join(', ')}`
          );
      }
    }
    for (const exportName of Object.keys(expected[entry] ?? {})) {
      if (!exports[exportName])
        changes.push(`${exportName}: in the snapshot, but no longer exported`);
    }
  }
  if (changes.length > 0) {
    errors.push(
      `What single exports pull in has changed:\n` +
        changes
          .slice(0, 30)
          .map(c => `      ${c}`)
          .concat(
            changes.length > 30
              ? [`      … and ${changes.length - 30} more`]
              : []
          )
          .join('\n') +
        '\n    If this is intended, run `pnpm check:tree-shaking --update` and ' +
        'commit the snapshot.'
    );
  }
}

if (errors.length > 0) {
  console.error('❌ Tree-shaking check failed:\n');
  for (const e of errors) console.error(`  • ${e}\n`);
  console.error('See DST-1315 (#5530) for how the package keeps tree-shaking.');
  process.exit(1);
}

console.log(
  `✅ Tree-shaking check passed: ${entries.length} entry points bundle to ` +
    `nothing when unused and only re-export, ${exportCount} exports pull in ` +
    'what the snapshot expects.'
);
