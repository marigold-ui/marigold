export interface Codemod {
  name: string;
  /**
   * User-facing one-liner, shown next to `name` in the interactive change
   * selection. Required so it cannot drift away from the codemod it
   * describes (a runner-side lookup by name silently degrades on a typo).
   */
  description: string;
  /** `path` is the file being migrated, when there is one */
  apply: (source: string, path?: string) => CodemodOutcome;
}

export type CodemodOutcome =
  | { kind: 'edited'; output: string; changes: string[]; warnings: string[] }
  | { kind: 'unchanged'; warnings: string[] }
  | { kind: 'skipped'; reason: string };

/** a codemod that only reports: it can never edit a file */
export interface ReportCodemod extends Codemod {
  apply: (
    source: string,
    path?: string
  ) => Exclude<CodemodOutcome, { kind: 'edited' }>;
}

export interface RestructureEntry {
  component: string;
  /** slot that receives the consumer's existing single-cva styles */
  primarySlot: string;
}

export interface ScaffoldEntry {
  name: string;
  /**
   * Components whose presence in the consumer theme makes this one required
   * at runtime (e.g. Checkbox renders BooleanField internally).
   */
  requiredBy: string[];
  /** shown in the report: why this component must exist in the theme */
  reason?: string;
  /**
   * Per-slot cva() argument source for slots whose classes are load-bearing
   * layout (2-space indented). Slots not listed are stubbed as `cva({})`.
   */
  loadBearing?: Record<string, string>;
}

export interface SwapEntry {
  component: string;
  slot: string;
  /**
   * Class-string literals of the old-baseline cva() argument, in source
   * order. The swap fires only when the consumer's literals equal these
   * byte-for-byte — proof the slot was never customized.
   */
  oldClasses: string[];
  /** Replacement source for the whole cva() argument (2-space indented). */
  newSource: string;
}

export interface StructureWarning {
  component: string;
  text: string;
}

export interface JsxRenameEntry {
  component: string;
  from: string;
  to: string;
  /** additionally wrap the prop value in an array (e.g. acceptedFileTypes) */
  wrapInArray?: boolean;
}

export interface JsxMemberRenameEntry {
  /** the compound root, e.g. 'Tabs' for Tabs.TabPanel */
  object: string;
  from: string;
  to: string;
}

export interface JsxRemovalEntry {
  component: string;
  prop: string;
  /** appended to the change message, e.g. what replaces the prop */
  note?: string;
}

export interface JsxImportRenameEntry {
  /** package the export moved in, e.g. '@marigold/icons' */
  package: string;
  from: string;
  to: string;
  /** appended to the change message, e.g. provenance of the mapping */
  note?: string;
}

export interface JsxUsageWarning {
  component: string;
  /** without `prop`, warns when the component is imported at all */
  prop?: string;
  /** with `value`, warns only when the prop has this literal value (or one
   *  that cannot be verified statically) */
  value?: string;
  text: string;
}

/**
 * Safe application-code transforms: lexically decidable prop renames and
 * removals on components verifiably imported from @marigold/components.
 * Anything requiring structural JSX moves or a design decision belongs in
 * `warnings`, never here.
 */
export interface JsxChanges {
  renames: JsxRenameEntry[];
  memberRenames: JsxMemberRenameEntry[];
  removals: JsxRemovalEntry[];
  /**
   * Renamed exports (e.g. the v18 icon migration). Applied via the
   * release-notes-blessed alias strategy: `import { Store as Pickup }` keeps
   * every call site untouched and cannot collide or shadow.
   */
  importRenames: JsxImportRenameEntry[];
  warnings: JsxUsageWarning[];
}

export interface TokenDependency {
  /** target-version tokens the component's implementation hardcodes */
  tokens: readonly string[];
  /** permalink to the hardcoded classes in the component source */
  url?: string;
}

/**
 * A token that kept its name but changed meaning (role or value) in the
 * target version — the case no rename scan can see. Detected two ways:
 * consumers who define the token get a definition-site warning with the
 * remap recipe; consumers who don't (the value comes from Marigold's CSS)
 * get warnings on old-role utilities and raw `var()` reads.
 */
export interface RepurposedToken {
  /** hand-written remap explanation, phrased to work in both warnings */
  recipe: string;
  /**
   * Token whose presence in the consumer CSS marks the remap as done —
   * definition-site warnings stop once it is defined.
   */
  settledBy?: string;
  /**
   * Utility prefixes that indicate the OLD role (e.g. `bg` for v17
   * `disabled`). Only meaningful when the role itself flipped; a pure
   * value flip (v17 `warning`) leaves this unset and is only detectable
   * at definition sites and raw `var()` reads.
   */
  oldRolePrefixes?: readonly string[];
}

/**
 * Design-token (`--color-*`) changes of the target version. Report-only:
 * token classes live in consumer-owned CSS and class strings, so every
 * finding is a warning, never an edit.
 */
export interface TokenChanges {
  /**
   * Old token name -> new name, or `null` when the token was removed
   * without a 1:1 replacement. Source of truth: the release notes.
   */
  renamed: Record<string, string | null>;
  /**
   * Removed token -> the token that takes over its job but carries a
   * different value. Reported as a removal with a successor, so the
   * message does not read as a drop-in rename.
   */
  replaced?: Record<string, string>;
  /** token names the target version introduced */
  added: readonly string[];
  /** tokens that kept their name but changed meaning */
  repurposed: Record<string, RepurposedToken>;
  /**
   * Components whose implementation hardcodes `added` tokens (not
   * themeable via the consumer theme) — a standalone theme missing the
   * token renders them partially unstyled.
   */
  componentDependencies: Record<string, TokenDependency>;
  /** permalink to the official token-change documentation */
  referenceUrl?: string;
}

export interface MigrationManifest {
  schemaVersion: 1;
  version: string;
  /**
   * Slot sets of the target version, keyed by component. `null` marks a
   * single style function (no slots). Source of truth: the `Theme` type in
   * @marigold/system — codegen will derive this; the v18 file is hand-written.
   */
  slots: Record<string, readonly string[] | null>;
  restructures: RestructureEntry[];
  scaffolds: ScaffoldEntry[];
  /** Formerly valid component keys that no longer exist. */
  removedComponents: string[];
  swaps: SwapEntry[];
  structureWarnings: StructureWarning[];
  /**
   * Starting styles for slots `stub-missing-slots` adds, keyed by component
   * and slot, as cva() argument source (2-space indented). For new slots an
   * empty `cva({})` would break, e.g. a part that must stay hidden until the
   * theme styles it. Unlisted slots are stubbed as `cva({})`.
   */
  slotDefaults?: Record<string, Record<string, string>>;
  jsx: JsxChanges;
  tokens: TokenChanges;
  /**
   * One-off transforms for changes no primitive can express. They run after
   * the JSX primitives and are selectable like any other edit codemod.
   */
  transforms?: Codemod[];
  /**
   * One-off report-only codemods (they only return warnings). They run with
   * the built-in reports, after every edit, and `--only` can't deselect them.
   */
  reports?: ReportCodemod[];
  /**
   * Pinned base URL of the default theme's component style sources
   * (`<url>/<Component>.styles.ts`), used in reports as the reference for
   * what a slot's styles look like in the target version.
   */
  stylesReferenceUrl?: string;
  /**
   * Docs page slug of the migration guide (e.g.
   * `getting-started/migration-v19`). The report links it, so the manual
   * steps the codemod leaves are one step away.
   */
  guide?: string;
  /**
   * Full URL of the migration guide while the target version is in
   * prerelease and the docs site doesn't serve `guide` yet. The report links
   * this instead of `guide`. Remove it with the release.
   */
  prereleaseGuideUrl?: string;
}
