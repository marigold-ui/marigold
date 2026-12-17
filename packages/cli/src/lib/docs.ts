import { type CacheOptions, fetchWithCache } from './cache.js';
import { SECTION_VALUES, isNamedSection } from './commands-spec.js';
import { docsUrl } from './config.js';
import {
  type Manifest,
  type ManifestPage,
  type ResolveResult,
  loadManifest,
  resolveComponent,
  resolvePage,
  suggestComponents,
  suggestPages,
} from './manifest.js';
import { sanitizeRemote } from './strip-ansi.js';

/** The sections `--section` names directly. */
export type NamedSection = (typeof SECTION_VALUES)[number];

/**
 * A named section, or the text of any heading on the page. The `string & {}`
 * keeps the named values visible to autocompletion.
 */
export type Section = NamedSection | (string & {});

// A named section other than `all`, which `sliceSection` can cut out.
const isSliceableSection = (
  section: string
): section is Exclude<NamedSection, 'all'> =>
  section !== 'all' && isNamedSection(section);

// Normalized result covering both components and standalone docs pages.
export interface PageDocs {
  kind: 'component' | 'page';
  name: string;
  slug: string;
  category: string;
  description?: string;
  section: Section;
  markdown: string;
  url: string;
  cacheHit: boolean;
}

const sectionHeadings: Record<Exclude<NamedSection, 'all'>, RegExp[]> = {
  props: [/^##\s+Props\b/im, /^##\s+API\b/im],
  usage: [/^##\s+Usage\b/im, /^##\s+Guidelines\b/im],
  examples: [/^##\s+Examples?\b/im, /^##\s+Appearance\b/im],
};

interface Heading {
  level: number;
  text: string;
  /** index of the heading's first character in the markdown */
  start: number;
}

// A heading with a custom anchor reaches the Markdown as
// `Editable cells \[#inline-editing]`. The anchor is not part of its name.
// The match starts only at `\` or `[` and cannot run past another `[`, so it
// stays linear on long input (CodeQL js/polynomial-redos).
const stripAnchor = (text: string): string =>
  text.replace(/\\?\[#[^\][]*\]$/, '').trimEnd();

// The heading as a reader types it in `--section`: without its anchor or
// inline code marks.
const headingName = (text: string): string =>
  stripAnchor(text).replace(/`/g, '').trim();

// Compare headings the way an agent types them: case-insensitive, without
// inline code or emphasis marks.
const normalizeHeading = (text: string): string =>
  stripAnchor(text)
    .replace(/[`*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

// ATX headings outside fenced code blocks. A `# comment` in a bash block is
// not a heading.
const findHeadings = (markdown: string): Heading[] => {
  const headings: Heading[] = [];
  let fence: string | null = null;
  let offset = 0;
  for (const line of markdown.split('\n')) {
    // CommonMark: a fence is indented at most 3 spaces, and only a fence
    // without an info string, at least as long as the opener, closes it.
    const fenceMatch = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence === null && fenceMatch) {
      fence = fenceMatch[1];
    } else if (fence !== null) {
      const marker = fenceMatch?.[1];
      if (
        marker &&
        !fenceMatch[2].trim() &&
        marker[0] === fence[0] &&
        marker.length >= fence.length
      )
        fence = null;
    } else {
      const heading = /^(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/.exec(line);
      if (heading) {
        headings.push({
          level: heading[1].length,
          text: heading[2],
          start: offset,
        });
      }
    }
    offset += line.length + 1;
  }
  return headings;
};

/**
 * The content under the first heading whose text matches `heading`, up to the
 * next heading of the same or a higher level. Throws, listing the page's
 * headings, when nothing matches; `page` names the page in that message.
 */
export const sliceHeading = (
  markdown: string,
  heading: string,
  page?: string
): string => {
  const headings = findHeadings(markdown);
  const wanted = normalizeHeading(heading);
  const matches = headings.filter(h => normalizeHeading(h.text) === wanted);

  if (matches.length === 0) {
    // The page title (h1) is the whole page, so it is not worth offering.
    const available = headings
      .filter(h => h.level > 1)
      .map(h => headingName(h.text));
    throw new Error(
      `No heading "${heading}"${page ? ` on ${page}` : ''}. ` +
        `Headings on this page: ${available.join(', ')}.`
    );
  }

  const [match] = matches;
  const next = headings.find(
    h => h.start > match.start && h.level <= match.level
  );
  const body = markdown.slice(match.start, next?.start ?? markdown.length);
  const note =
    matches.length > 1
      ? `\n_"${heading}" appears ${matches.length} times on this page. This is the first; use \`--section all\` to read the others._\n`
      : '';
  return body.trim() + '\n' + note;
};

export const sliceSection = (
  markdown: string,
  section: Exclude<NamedSection, 'all'>
): string => {
  const patterns = sectionHeadings[section];
  for (const pattern of patterns) {
    const match = pattern.exec(markdown);
    if (!match) continue;
    const start = match.index;
    const rest = markdown.slice(start + match[0].length);
    const nextHeading = /\n##\s+\S/.exec(rest);
    const end = nextHeading
      ? start + match[0].length + nextHeading.index
      : markdown.length;
    return markdown.slice(start, end).trim() + '\n';
  }
  return `_Section "${section}" not found in docs._\n`;
};

export interface GetPageDocsOptions extends CacheOptions {
  section?: Section;
}

type QueryResult = Pick<
  PageDocs,
  'kind' | 'name' | 'slug' | 'category' | 'description'
>;

const fromComponent = (r: ResolveResult): QueryResult => ({
  kind: 'component',
  name: r.component.name,
  slug: r.component.slug,
  category: r.category.name,
  description: r.component.description,
});

const fromPage = (p: ManifestPage): QueryResult => ({
  kind: 'page',
  name: p.title,
  slug: p.slug,
  category: p.category,
  description: p.description,
});

// Resolve the positional query to either a component or a standalone page.
// `components/…` slugs try the component cascade first, then fall through to
// the page resolver (e.g. the `components/form` overview page, which `list`
// advertises but is not a 3-segment component). Everything else tries the
// component cascade, then falls back to pages.
const resolveQuery = (
  manifest: Manifest,
  input: string
): QueryResult | null => {
  const component = resolveComponent(manifest, input);
  if (component) return fromComponent(component);

  const page = resolvePage(manifest, input);
  return page ? fromPage(page) : null;
};

export const getPageDocs = async (
  input: string,
  options: GetPageDocsOptions = {}
): Promise<PageDocs> => {
  const { manifest } = await loadManifest(options);
  const resolved = resolveQuery(manifest, input);

  if (!resolved) {
    const suggestions = [
      ...suggestComponents(manifest, input).map(c => c.name),
      ...suggestPages(manifest, input).map(p => p.slug),
    ].slice(0, 3);
    const hint = suggestions.length
      ? ` Did you mean: ${suggestions.join(', ')}?`
      : '';
    throw new Error(`No docs page "${input}" found.${hint}`);
  }

  // Use the pretty URL form (rewritten by Next to /api/md/...). The /api/md
  // route behaves differently when hit directly vs through the rewrite in dev.
  const url = `${docsUrl()}/${resolved.slug}.md`;
  // Sanitize at the boundary: remote markdown can contain terminal escape
  // sequences (OSC 52 clipboard, cursor moves, DCS) that would otherwise hit
  // the user's terminal via the markdown / plain output paths.
  const { value: markdown, hit } = await fetchWithCache<string>(
    url,
    text => sanitizeRemote(text),
    options
  );

  const section = options.section ?? 'all';
  let sliced: string;
  if (section === 'all') {
    sliced = markdown;
  } else if (resolved.kind === 'page' && section === 'props') {
    // "props" is meaningless for non-component pages; emit a page-aware note
    // instead of a generic "section not found" placeholder.
    sliced = `_"props" is a component-only section._\n`;
  } else if (isSliceableSection(section)) {
    sliced = sliceSection(markdown, section);
  } else {
    sliced = sliceHeading(markdown, section, resolved.slug);
  }

  return {
    ...resolved,
    section,
    markdown: sliced,
    url,
    cacheHit: hit,
  };
};
