#!/usr/bin/env node
import pc from 'picocolors';
import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { runCompleteSuggest, runCompletion } from '../commands/completion.js';
import { runDocs } from '../commands/docs.js';
import { type ExamplesSubcommand, runExamples } from '../commands/examples.js';
import { runList } from '../commands/list.js';
import { runSearch } from '../commands/search.js';
import {
  type TelemetrySubcommand,
  runTelemetry,
} from '../commands/telemetry.js';
import type { ValidateChecks, ValidateFormat } from '../commands/validate.js';
import {
  type DoctorFormat,
  EXAMPLES_SUBCOMMANDS,
  type SubcommandName,
  TELEMETRY_SUBCOMMANDS,
  TOP_LEVEL_NAMES,
  defaultOutputFormat,
  defaultReportFormat,
  doctorFormatValues,
  isNamedSection,
} from '../lib/commands-spec.js';
import type { OutputFormat } from '../lib/format.js';
import { nearest } from '../lib/suggest.js';
import {
  TELEMETRY_NOTICE_URL,
  emit,
  enumArg,
  intArg,
  unresolvedArg,
} from '../lib/telemetry.js';
import type { VersionWarning } from '../lib/version-warning.js';

// Package root: dist/bin/marigold.mjs → ../.. = packages/cli/
const packageRoot = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..'
);

// Local dev only: .env.local is excluded from the published `files`, so this
// is a no-op for installed copies. Existing process.env values still win.
try {
  process.loadEnvFile(path.join(packageRoot, '.env.local'));
} catch {
  // file absent or unreadable — ignore
}

const readCliVersion = (): string => {
  try {
    const pkg = JSON.parse(
      readFileSync(path.join(packageRoot, 'package.json'), 'utf8')
    ) as { version?: string };
    return pkg.version ?? '0.0.0';
  } catch {
    return '0.0.0';
  }
};

const CLI_VERSION = readCliVersion();

// Update the URL, once the CLI docs are published.
const help = `
${pc.bold('marigold')} — Marigold Design System CLI

${pc.bold('Usage:')}
  marigold <command> [options]

${pc.bold('Commands:')}
  docs <name|slug>      Fetch docs for a component or page
  list                  List available components and pages
  search <query>        Find components by what their docs say
  examples <action>     Browse application patterns (list | get <slug>)
  validate <file>       Validate a Marigold component file
  init                  Set up Marigold in a project
  doctor                Diagnose a project's Marigold setup
  migrate [version]     Apply codemods for a breaking Marigold release
  telemetry <action>    Manage telemetry (status|enable|disable)
  completion <shell>    Print shell completion script (bash|zsh|fish)

${pc.bold('Docs options:')}
  --section <name>    props | usage | examples | all (default: all),
                      or any heading on the page, e.g. "Selection"
  --format  <name>    markdown | json | plain (default: see below)
  --fresh             Bypass the local cache
  --offline           Use only the local cache

${pc.bold('List options:')}
  --category <name>   Filter by category (actions, form, foundations,
                      patterns, getting-started, ...)
  --search   <term>   Filter by name
  --format   <name>   markdown | json | plain (default: see below)

${pc.bold('Search options:')}
  --limit    <n>      Max results (default: 5)
  --format   <name>   markdown | json | plain (default: see below)
  --fresh             Bypass the local cache
  --offline           Use only the local cache

${pc.bold('Examples options:')}
  --format   <name>   markdown | json | plain (default: see below)
  --fresh             Bypass the local cache
  --offline           Use only the local cache

${pc.bold('Validate options:')}
  --checks <name>     technical | spatial | a11y | all (default: all)
  --format <name>     text | json (default: see below)

${pc.bold('Init options:')}
  --yes               Skip confirmation prompts
  --skip-install      Don't run the package install step

${pc.bold('Doctor options:')}
  --format  <name>    text | json (default: see below)
  --offline           Skip the network; use only the local cache

${pc.bold('Migrate options:')}
  [version]           Migration to run (e.g. v18). When omitted, the
                      migrations newer than the one recorded in package.json
                      and up to the installed major are confirmed
                      interactively
  [path]              Directory to migrate (default: current directory).
                      Applying needs the package that declares
                      @marigold/components or @marigold/system; dry runs
                      work anywhere
  --dry-run           Report what would change without writing files
  --only <names>      Apply only these changes (comma-separated codemod
                      names from the pre-analysis); skips the interactive
                      selection. Warnings always run.

${pc.bold('Output format:')}
  When --format is omitted, output is human-readable (markdown or text) in
  an interactive terminal and json when stdout is piped or captured, e.g.
  by an AI agent, a script or CI.

${pc.bold('Environment:')}
  MARIGOLD_DOCS_URL              Override docs site base URL
  MARIGOLD_CACHE_TTL_MS          Override cache TTL in milliseconds
  MARIGOLD_VALIDATE_DISABLED=1   Skip validation (exit immediately)
  MARIGOLD_TELEMETRY_DISABLED=1  Opt out of telemetry
  DO_NOT_TRACK=1                 Opt out of telemetry (standard)

${pc.bold('Telemetry:')}
  Anonymous, identifier-free usage data is reported by default so we can see
  which commands and components matter. Opt out with "marigold telemetry
  disable". What is collected: ${TELEMETRY_NOTICE_URL}

See https://www.marigold-ui.io for component documentation.
`;

const isOutputFormat = (v: string): v is OutputFormat =>
  v === 'markdown' || v === 'json' || v === 'plain';

// Shared by docs, list, search and examples. `format` is null only when an
// explicit --format is invalid, since the TTY default is always valid.
// `telemetryFormat` is clamped so the raw string never leaks into telemetry.
const resolveOutputFormat = (
  flag: string | undefined
): {
  format: OutputFormat | null;
  telemetryFormat: OutputFormat | 'invalid';
} => {
  const value = flag ?? defaultOutputFormat();
  const format = isOutputFormat(value) ? value : null;
  return { format, telemetryFormat: format ?? 'invalid' };
};

// From the babel-free commands-spec.ts rather than ../commands/doctor.js, so
// the doctor module and its @babel/parser stay off the hot path.
const isDoctorFormat = (v: string): v is DoctorFormat =>
  (doctorFormatValues as readonly string[]).includes(v);

// `--section` takes a named section or any heading text. A heading is free
// text, so telemetry records only that one was given, never the text itself.
const sectionArg = (value: string | undefined): string => {
  if (value === undefined) return 'all';
  if (isNamedSection(value)) return value;
  return value.trim() ? 'heading' : 'invalid';
};

// Named sections match in any case, so `--section Usage` keeps the named
// section's `## Guidelines` fallback instead of becoming a heading lookup.
const normalizeSection = (value: string | undefined): string | undefined => {
  const trimmed = value?.trim();
  const lower = trimmed?.toLowerCase();
  return lower !== undefined && isNamedSection(lower) ? lower : trimmed;
};

const isTelemetrySub = (v: string): v is TelemetrySubcommand =>
  (TELEMETRY_SUBCOMMANDS as readonly string[]).includes(v);

const cacheFlagArgs = (values: {
  fresh?: boolean;
  offline?: boolean;
}): Record<string, string> => ({
  ...(values.fresh ? { fresh: 'true' } : {}),
  ...(values.offline ? { offline: 'true' } : {}),
});

const isValidateChecks = (v: string): v is ValidateChecks =>
  v === 'technical' || v === 'spatial' || v === 'a11y' || v === 'all';

const isValidateFormat = (v: string): v is ValidateFormat =>
  v === 'json' || v === 'text';

// Thrown by `fail()` so the existing try/catch in `main()` can handle
// validation failures without bypassing the telemetry emit block.
class CliError extends Error {}

function fail(message: string): never {
  throw new CliError(message);
}

const parseDocsCommand = (argv: string[]) =>
  parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      section: { type: 'string' },
      format: { type: 'string' },
      fresh: { type: 'boolean', default: false },
      offline: { type: 'boolean', default: false },
    },
  });

const parseListCommand = (argv: string[]) =>
  parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      category: { type: 'string' },
      search: { type: 'string' },
      format: { type: 'string' },
      fresh: { type: 'boolean', default: false },
      offline: { type: 'boolean', default: false },
    },
  });

const parseSearchCommand = (argv: string[]) =>
  parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      limit: { type: 'string' },
      format: { type: 'string' },
      fresh: { type: 'boolean', default: false },
      offline: { type: 'boolean', default: false },
    },
  });

const parseExamplesCommand = (argv: string[]) =>
  parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      format: { type: 'string' },
      fresh: { type: 'boolean', default: false },
      offline: { type: 'boolean', default: false },
    },
  });

const parseValidateCommand = (argv: string[]) =>
  parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      checks: { type: 'string', default: 'all' },
      format: { type: 'string' },
    },
  });

const parseInitCommand = (argv: string[]) =>
  parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      yes: { type: 'boolean', default: false },
      'skip-install': { type: 'boolean', default: false },
    },
  });

const parseDoctorCommand = (argv: string[]) =>
  parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      format: { type: 'string' },
      offline: { type: 'boolean', default: false },
    },
  });

const parseMigrateCommand = (argv: string[]) =>
  parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      'dry-run': { type: 'boolean', default: false },
      only: { type: 'string' },
    },
  });

const isExamplesSub = (v: string): v is ExamplesSubcommand =>
  (EXAMPLES_SUBCOMMANDS as readonly string[]).includes(v);

// Write command output, guaranteeing a single trailing newline so piped/captured
// output stays line-delimited regardless of what the renderer produced.
const writeOutput = (output: string): void => {
  process.stdout.write(output);
  if (!output.endsWith('\n')) process.stdout.write('\n');
};

// On stderr so piped stdout stays clean for `grep` and JSON parsers.
const writeVersionWarning = (warning: VersionWarning | null): void => {
  if (warning)
    process.stderr.write(pc.yellow(`Warning: ${warning.message}`) + '\n');
};

export const main = async (
  argv: string[] = process.argv.slice(2)
): Promise<number> => {
  if (argv.length === 0 || argv[0] === '-h' || argv[0] === '--help') {
    process.stdout.write(help);
    return 0;
  }

  if (argv[0] === '-v' || argv[0] === '--version') {
    process.stdout.write(CLI_VERSION + '\n');
    return 0;
  }

  // Completion paths are handled before telemetry/dispatch wiring so they stay
  // fast and side-effect-free. `__complete` runs on every TAB press.
  if (argv[0] === '__complete') {
    const sepIdx = argv.indexOf('--');
    const words = sepIdx >= 0 ? argv.slice(sepIdx + 1) : argv.slice(1);
    process.stdout.write(runCompleteSuggest(words));
    return 0;
  }

  if (argv[0] === 'completion') {
    const result = runCompletion(argv[1]);
    const stream = result.exitCode === 0 ? process.stdout : process.stderr;
    stream.write(result.output);
    return result.exitCode;
  }

  const [command, ...rest] = argv;
  const startedAt = Date.now();
  let exitCode = 0;
  let cacheHit: boolean | undefined;
  let telemetryArgs: Record<string, string> | undefined;

  try {
    if (command === 'docs') {
      const { positionals, values } = parseDocsCommand(rest);
      const [componentInput] = positionals;
      const { format, telemetryFormat } = resolveOutputFormat(values.format);

      // Record telemetry args before validation so failed runs still report
      // which flags were supplied.
      telemetryArgs = {
        component: unresolvedArg(componentInput),
        section: sectionArg(normalizeSection(values.section)),
        format: telemetryFormat,
        ...cacheFlagArgs(values),
      };

      if (!componentInput) fail('Usage: marigold docs <name-or-slug>');
      if (values.section !== undefined && !values.section.trim()) {
        fail('Invalid --section: pass a section name or a heading');
      }
      if (!format) fail(`Invalid --format: ${values.format}`);

      const result = await runDocs({
        component: componentInput,
        section: normalizeSection(values.section) ?? 'all',
        format,
        fresh: values.fresh,
        offline: values.offline,
      });

      writeOutput(result.output);
      // `--format json` carries the warning as a field instead.
      if (format !== 'json') writeVersionWarning(result.warning);
      cacheHit = result.cacheHit;
      telemetryArgs = { ...telemetryArgs, component: result.slug };
    } else if (command === 'list') {
      const { values } = parseListCommand(rest);
      const { format, telemetryFormat } = resolveOutputFormat(values.format);

      telemetryArgs = {
        format: telemetryFormat,
        ...(values.category
          ? { category: unresolvedArg(values.category) }
          : {}),
        ...(values.search ? { search: 'used' } : {}),
        ...cacheFlagArgs(values),
      };

      if (!format) fail(`Invalid --format: ${values.format}`);

      const result = await runList({
        category: values.category,
        search: values.search,
        format,
        fresh: values.fresh,
        offline: values.offline,
      });

      writeOutput(result.output);
      cacheHit = result.cacheHit;
      if (result.category) {
        telemetryArgs = { ...telemetryArgs, category: result.category };
      }
    } else if (command === 'search') {
      const { positionals, values } = parseSearchCommand(rest);
      // Join positionals so both `search "field validation"` and the
      // unquoted `search field validation` resolve to the same query.
      const query = positionals.join(' ').trim();
      const { format, telemetryFormat } = resolveOutputFormat(values.format);

      telemetryArgs = {
        format: telemetryFormat,
        ...(query ? { query: 'used' } : {}),
        ...(values.limit ? { limit: intArg(values.limit) } : {}),
        ...cacheFlagArgs(values),
      };

      if (!query) fail('Usage: marigold search <query>');
      if (!format) fail(`Invalid --format: ${values.format}`);
      let limit: number | undefined;
      if (values.limit !== undefined) {
        limit = Number(values.limit);
        if (!Number.isInteger(limit) || limit < 1) {
          fail(`Invalid --limit: ${values.limit} (must be a positive integer)`);
        }
      }

      const result = await runSearch({
        query,
        limit,
        format,
        fresh: values.fresh,
        offline: values.offline,
      });

      writeOutput(result.output);
      writeVersionWarning(result.warning);
      cacheHit = result.cacheHit;
    } else if (command === 'examples') {
      const { positionals, values } = parseExamplesCommand(rest);
      const [sub, slug] = positionals;
      const { format, telemetryFormat } = resolveOutputFormat(values.format);

      telemetryArgs = {
        sub: enumArg(sub, EXAMPLES_SUBCOMMANDS, ''),
        format: telemetryFormat,
        ...(slug ? { slug: unresolvedArg(slug) } : {}),
        ...cacheFlagArgs(values),
      };

      if (!sub || !isExamplesSub(sub)) {
        fail('Usage: marigold examples <list|get> [slug]');
      }
      if (sub === 'list' && positionals.length > 1) {
        fail('Usage: marigold examples list (takes no arguments)');
      }
      if (sub === 'get' && !slug) {
        fail('Usage: marigold examples get <slug>');
      }
      if (sub === 'get' && positionals.length > 2) {
        fail('Usage: marigold examples get <slug>');
      }
      if (!format) fail(`Invalid --format: ${values.format}`);

      const result = await runExamples({
        subcommand: sub,
        slug,
        format,
        fresh: values.fresh,
        offline: values.offline,
      });

      writeOutput(result.output);
      cacheHit = result.cacheHit;
      if (result.slug) {
        telemetryArgs = { ...telemetryArgs, slug: result.slug };
      }
    } else if (command === 'validate') {
      // Enforced only in runValidate, so CLI and programmatic callers behave
      // identically: it returns hasErrors: false and exits 0.
      const { positionals, values } = parseValidateCommand(rest);
      const [fileInput] = positionals;
      const checks = values.checks ?? 'all';
      const format = values.format ?? defaultReportFormat();

      // Clamp to a known enum value so an invalid flag never leaks the raw
      // string into telemetry (validation below runs after telemetryArgs is
      // set). Mirrors the doctor command's --format clamping.
      telemetryArgs = {
        checks: isValidateChecks(checks) ? checks : 'invalid',
        format: isValidateFormat(format) ? format : 'invalid',
      };

      if (!fileInput) fail('Usage: marigold validate <file.tsx>');
      // Multi-file validation is a follow-up ticket. A second positional is
      // rejected rather than dropped — validating only the first and exiting 0
      // would read as "both files are fine".
      if (positionals.length > 1) {
        fail('Usage: marigold validate <file.tsx> (one file at a time)');
      }
      if (values.checks && !isValidateChecks(values.checks)) {
        fail(`Invalid --checks: ${values.checks}`);
      }
      if (values.format && !isValidateFormat(values.format)) {
        fail(`Invalid --format: ${values.format}`);
      }

      const { runValidate } = await import('../commands/validate.js');
      const result = await runValidate({
        file: fileInput,
        checks: (values.checks as ValidateChecks | undefined) ?? 'all',
        format: format as ValidateFormat,
      });

      writeOutput(result.output);
      exitCode = result.hasErrors ? 1 : 0;
    } else if (command === 'init') {
      const { values } = parseInitCommand(rest);
      telemetryArgs = {
        ...(values.yes ? { yes: 'true' } : {}),
        ...(values['skip-install'] ? { skipInstall: 'true' } : {}),
      };
      // Lazy so @babel/parser, magic-string and @clack/prompts stay off the
      // docs/list hot path agents hammer.
      const { runInit } = await import('../commands/init.js');
      await runInit({
        yes: values.yes,
        skipInstall: values['skip-install'],
      });
    } else if (command === 'doctor') {
      const { positionals, values } = parseDoctorCommand(rest);
      const format = values.format ?? defaultReportFormat();
      // Only { format }, deliberately: doctor telemetry is scoped to the output
      // format, so --offline isn't tracked. Clamped so an invalid value never
      // leaks the raw string into telemetry.
      telemetryArgs = {
        format: enumArg(format, doctorFormatValues, 'invalid'),
      };

      if (positionals.length > 0) {
        fail('Usage: marigold doctor (takes no arguments)');
      }
      if (values.format && !isDoctorFormat(values.format)) {
        fail(`Invalid --format: ${values.format} (expected text or json)`);
      }

      // Lazy-load: doctor pulls in @babel/parser (provider detection), which we
      // keep off the docs/list hot path agents hammer.
      const { runDoctor } = await import('../commands/doctor.js');
      const result = await runDoctor({
        format: format as DoctorFormat,
        offline: values.offline,
      });

      writeOutput(result.output);
      if (result.hasErrors) exitCode = 1;
    } else if (command === 'migrate') {
      const { positionals, values } = parseMigrateCommand(rest);
      // the version positional is optional: `migrate ./src` treats the first
      // positional as a path, `migrate v18 ./src` as version + path. Both
      // `18` and `v18` name a migration.
      const [first, second] = positionals;
      const explicitVersion =
        first !== undefined && /^v?\d+$/.test(first)
          ? first.startsWith('v')
            ? first
            : `v${first}`
          : undefined;
      const targetPath = (explicitVersion ? second : first) ?? process.cwd();

      telemetryArgs = {
        version: explicitVersion ?? 'auto',
        ...(values['dry-run'] ? { dryRun: 'true' } : {}),
      };

      // A version-ish first positional that is not an exact major is a typo,
      // not a directory. Checked before the count below, which would
      // otherwise swallow `migrate 18.1 ./src` as "too many paths".
      if (
        !explicitVersion &&
        first !== undefined &&
        /^v?\d+\.[\d.]*$/.test(first)
      ) {
        fail(
          `Unknown migration '${first}' — migrations are named by major version. ` +
            `Did you mean v${Number.parseInt(first.replace(/^v/, ''), 10)}?`
        );
      }
      if (positionals.length > (explicitVersion ? 2 : 1)) {
        fail(
          'Usage: marigold migrate [version] [path] [--dry-run] [--only <names>]'
        );
      }

      // Lazy-load: migrate pulls in @babel/parser and magic-string, which we
      // keep off the docs/list hot path.
      const { runMigrateCommand } = await import('../commands/migrate.js');
      exitCode = await runMigrateCommand({
        version: explicitVersion,
        targetPath,
        dryRun: values['dry-run'],
        only: values.only
          ?.split(',')
          .map(s => s.trim())
          .filter(Boolean),
        write: writeOutput,
      });
    } else if (command === 'telemetry') {
      const [sub] = rest;
      telemetryArgs = sub
        ? { sub: enumArg(sub, TELEMETRY_SUBCOMMANDS, '') }
        : {};
      if (!sub || !isTelemetrySub(sub)) {
        fail('Usage: marigold telemetry <status|enable|disable>');
      }
      writeOutput(runTelemetry({ subcommand: sub }));
    } else {
      const suggestion = nearest(command, TOP_LEVEL_NAMES);
      const didYouMean = suggestion ? `\n\nDid you mean "${suggestion}"?` : '';
      fail(
        `Unknown command: ${command}${didYouMean}\n\nRun "marigold --help" for usage.`
      );
    }
  } catch (err) {
    if (err instanceof Error && err.name === 'InitCancelError') {
      // Aborted: SIGINT-style 130 so wrapping scripts can tell abort from
      // completion. The init flow already printed "Aborted."
      exitCode = 130;
    } else {
      const message = err instanceof Error ? err.message : String(err);
      process.stderr.write(pc.red(message) + '\n');
      exitCode = 1;
    }
  }

  // `completion` and `__complete` are filtered out — they return early above
  // and aren't included in telemetry by design.
  const commandForTelemetry =
    command !== 'completion' && (TOP_LEVEL_NAMES as string[]).includes(command)
      ? (command as Exclude<SubcommandName, 'completion'>)
      : null;
  if (commandForTelemetry) {
    emit({
      command: commandForTelemetry,
      cliVersion: CLI_VERSION,
      startedAt,
      exitCode,
      cacheHit,
      args: telemetryArgs,
    });
  }

  return exitCode;
};

// Only auto-invoke when this module is the entry point (i.e. the user ran
// `marigold ...`). When imported from tests, `main()` is awaited explicitly.
// argv[1] is resolved through symlinks because global bins (npm -g, manual
// links) are symlinks, while import.meta.url is always the realpath.
const resolveEntry = (p: string): string => {
  try {
    return realpathSync(p);
  } catch {
    return path.resolve(p);
  }
};
const isEntryPoint = process.argv[1]
  ? fileURLToPath(import.meta.url) === resolveEntry(process.argv[1])
  : false;

// `process.exit()` does not wait for a pipe. When stdout is piped or captured
// (an agent, `$(...)`, `| jq`), anything beyond the OS pipe buffer (64 KB) was
// dropped and large `--format json` payloads arrived truncated. An empty write
// is queued behind the pending output, so its callback fires once that output
// has been handed over.
const exitWhenFlushed = (code: number): void => {
  const exit = () => process.exit(code);
  // A reader that closes early (`| head`) is not an error worth a stack trace.
  process.stdout.once('error', exit);
  process.stdout.write('', () => process.stderr.write('', exit));
};

if (isEntryPoint) {
  // A reader that closes early (`| head`) while a slow command is still
  // running raises EPIPE on stdout. Without a listener that is an unhandled
  // 'error' event and a stack trace, so exit quietly. Other errors are left to
  // `exitWhenFlushed`, which attaches its own listener once main() resolves.
  process.stdout.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EPIPE') process.exit(0);
  });
  main().then(exitWhenFlushed, err => {
    process.stderr.write(String(err) + '\n');
    exitWhenFlushed(1);
  });
}
