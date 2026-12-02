import { type Section, getPageDocs } from '../lib/docs.js';
import { type OutputFormat, formatDocs } from '../lib/format.js';
import {
  type VersionWarning,
  loadVersionWarning,
} from '../lib/version-warning.js';

export interface RunDocsOptions {
  component: string;
  section?: Section;
  format?: OutputFormat;
  fresh?: boolean;
  offline?: boolean;
  /** Where to look for the installed `@marigold/components`. */
  cwd?: string;
}

export interface RunDocsResult {
  output: string;
  cacheHit: boolean;
  // The manifest slug the input resolved to, e.g. `components/actions/button`.
  slug: string;
  // Set when the installed `@marigold/components` is older than the docs.
  warning: VersionWarning | null;
}

export const runDocs = async (
  options: RunDocsOptions
): Promise<RunDocsResult> => {
  if (!options.component) {
    throw new Error('Usage: marigold docs <name-or-slug>');
  }

  // Run the warning alongside the page fetch. With a cold or disabled cache
  // (e.g. MARIGOLD_CACHE_TTL_MS=0) it fetches the manifest itself, and its
  // timeout keeps it from holding the output back.
  const [docs, warning] = await Promise.all([
    getPageDocs(options.component, {
      section: options.section ?? 'all',
      fresh: options.fresh,
      offline: options.offline,
    }),
    loadVersionWarning({ cwd: options.cwd, offline: options.offline }),
  ]);

  const output = formatDocs(docs, options.format ?? 'markdown', warning);
  return { output, cacheHit: docs.cacheHit, slug: docs.slug, warning };
};
