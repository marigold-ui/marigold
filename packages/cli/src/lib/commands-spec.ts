// Single source of truth for the CLI's command surface, used by the tab
// completion suggester. Keep in sync with the parseArgs blocks in
// bin/marigold.ts and the help template.
import type { ValidateFormat } from '../commands/validate.js';
import type { OutputFormat } from './format.js';

export type PositionalKind =
  | 'component'
  | 'category'
  | 'query'
  | 'file'
  | 'telemetry-sub'
  | 'examples-sub';

export interface FlagSpec {
  name: string;
  type: 'string' | 'boolean';
  values?: readonly string[];
  // For string flags whose values are sourced from the manifest at runtime.
  valuesFrom?: 'category';
}

export interface SubcommandSpec {
  name: string;
  flags: readonly FlagSpec[];
  positionalKind?: PositionalKind;
}

const formatValues = ['markdown', 'json', 'plain'] as const;
const validateFormatValues = ['text', 'json'] as const;
const validateChecksValues = ['technical', 'spatial', 'a11y', 'all'] as const;
const sectionValues = ['props', 'usage', 'examples', 'all'] as const;
const telemetrySubValues = ['status', 'enable', 'disable'] as const;
const examplesSubValues = ['list', 'get'] as const;
const completionShellValues = ['bash', 'zsh', 'fish'] as const;

export const SECTION_VALUES = sectionValues;

/** One of the sections `--section` names directly, as opposed to a heading. */
export const isNamedSection = (
  value: string
): value is (typeof sectionValues)[number] =>
  (sectionValues as readonly string[]).includes(value);
export const TELEMETRY_SUBCOMMANDS = telemetrySubValues;
export const EXAMPLES_SUBCOMMANDS = examplesSubValues;
export const COMPLETION_SHELLS = completionShellValues;

// Single source of truth for `marigold doctor --format`. This module is
// babel-free, so both the bin (which must stay off the lazy-load boundary that
// keeps @babel/parser out of the hot path) and commands/doctor.ts derive their
// guard/type from it instead of re-declaring the enum.
export const doctorFormatValues = ['text', 'json'] as const;
export type DoctorFormat = (typeof doctorFormatValues)[number];

// Default --format when the flag is omitted: human-readable in an interactive
// terminal, JSON when stdout is piped or captured (agents, scripts, CI). An
// explicit --format always wins. Resolved only in the bin; the programmatic
// run*() APIs keep their fixed markdown/text fallback.
export const defaultOutputFormat = (
  isTTY: boolean = Boolean(process.stdout.isTTY)
): OutputFormat => (isTTY ? 'markdown' : 'json');

// For the commands whose human format is `text` (doctor, validate). Typed as
// both formats so the compiler flags it if the two enums ever diverge.
export const defaultReportFormat = (
  isTTY: boolean = Boolean(process.stdout.isTTY)
): DoctorFormat & ValidateFormat => (isTTY ? 'text' : 'json');

export type SubcommandName =
  | 'docs'
  | 'list'
  | 'search'
  | 'examples'
  | 'validate'
  | 'init'
  | 'doctor'
  | 'migrate'
  | 'telemetry'
  | 'completion';

export const SUBCOMMANDS: readonly SubcommandSpec[] = [
  {
    name: 'docs',
    positionalKind: 'component',
    flags: [
      { name: '--section', type: 'string', values: sectionValues },
      { name: '--format', type: 'string', values: formatValues },
      { name: '--fresh', type: 'boolean' },
      { name: '--offline', type: 'boolean' },
    ],
  },
  {
    name: 'list',
    flags: [
      { name: '--category', type: 'string', valuesFrom: 'category' },
      { name: '--search', type: 'string' },
      { name: '--format', type: 'string', values: formatValues },
      { name: '--fresh', type: 'boolean' },
      { name: '--offline', type: 'boolean' },
    ],
  },
  {
    name: 'search',
    positionalKind: 'query',
    flags: [
      { name: '--limit', type: 'string' },
      { name: '--format', type: 'string', values: formatValues },
      { name: '--fresh', type: 'boolean' },
      { name: '--offline', type: 'boolean' },
    ],
  },
  {
    name: 'examples',
    positionalKind: 'examples-sub',
    flags: [
      { name: '--format', type: 'string', values: formatValues },
      { name: '--fresh', type: 'boolean' },
      { name: '--offline', type: 'boolean' },
    ],
  },
  {
    name: 'validate',
    positionalKind: 'file',
    flags: [
      { name: '--checks', type: 'string', values: validateChecksValues },
      { name: '--format', type: 'string', values: validateFormatValues },
    ],
  },
  {
    name: 'init',
    flags: [
      { name: '--yes', type: 'boolean' },
      { name: '--skip-install', type: 'boolean' },
    ],
  },
  {
    name: 'doctor',
    flags: [
      { name: '--format', type: 'string', values: doctorFormatValues },
      { name: '--offline', type: 'boolean' },
    ],
  },
  {
    name: 'migrate',
    flags: [
      { name: '--dry-run', type: 'boolean' },
      { name: '--only', type: 'string' },
    ],
  },
  {
    name: 'telemetry',
    positionalKind: 'telemetry-sub',
    flags: [],
  },
  {
    name: 'completion',
    flags: [],
  },
];

export const TOP_LEVEL_NAMES = SUBCOMMANDS.map(s => s.name) as SubcommandName[];

export const findSubcommand = (name: string): SubcommandSpec | undefined =>
  SUBCOMMANDS.find(s => s.name === name);

export const findFlag = (
  sub: SubcommandSpec,
  name: string
): FlagSpec | undefined => sub.flags.find(f => f.name === name);
