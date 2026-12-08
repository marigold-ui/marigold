import { type AnyNode, jsxOpeningName } from '../../tsx-ast.js';
import { MARIGOLD_COMPONENTS } from '../anchor.js';
import { parseOr } from '../engine.js';
import { jsxElements, localsFor } from '../primitives/jsx.js';
import type { ReportCodemod } from '../types.js';

// In v19 `<Popover>` is a compound component that only works inside a
// `<Popover.Trigger>` (DST-1485). A `<Popover>` outside one is most likely the
// old internal primitive, which compiles but renders differently. Only the
// JSX ancestors in the same file count: a `<Popover>` rendered by one
// component, or held in a variable, and placed inside a trigger elsewhere
// can't be told apart, so the warning says so and leaves the decision to the
// reader (DST-2044).

/** `<P.Trigger>`, where `P` is a local name of Marigold's `Popover` */
const isPopoverTrigger = (el: AnyNode, popovers: Set<string>): boolean => {
  const name = (el.openingElement as AnyNode | undefined)?.name as
    AnyNode | undefined;
  if (name?.type !== 'JSXMemberExpression') return false;
  const object = name.object as AnyNode | undefined;
  const property = name.property as { name?: string } | undefined;
  return (
    object?.type === 'JSXIdentifier' &&
    popovers.has((object as { name?: string }).name ?? '') &&
    property?.name === 'Trigger'
  );
};

const lineOf = (el: AnyNode): number | undefined =>
  (el.loc as { start?: { line?: number } } | undefined)?.start?.line;

export const v19PopoverOutsideTrigger: ReportCodemod = {
  name: 'v19-popover-outside-trigger',
  description: 'report a Popover that is not inside a Popover.Trigger',
  apply: source => {
    if (!source.includes(MARIGOLD_COMPONENTS)) {
      return { kind: 'unchanged', warnings: [] };
    }
    const warnings: string[] = [];
    // A file that doesn't parse is reported by the pipeline already.
    parseOr(source, file => {
      const popovers = new Set(localsFor(file, ['Popover']).keys());

      const elements = jsxElements(file);
      // JSX elements nest, so "inside a trigger" is "inside its source range".
      const triggers = elements
        .filter(el => isPopoverTrigger(el, popovers))
        .map(el => [el.start as number, el.end as number] as const);

      for (const el of elements) {
        if (!popovers.has(jsxOpeningName(el) ?? '')) continue;
        const start = el.start as number;
        if (triggers.some(([from, to]) => from < start && start < to)) {
          continue;
        }
        const line = lineOf(el);
        warnings.push(
          `Popover${line ? ` (line ${line})` : ''}: not inside a \`Popover.Trigger\` in this file. In v19 \`<Popover>\` is a compound component (DST-1485) that only works inside a \`Popover.Trigger\`; used on its own it is most likely the old internal primitive, which still compiles but renders differently. If it ends up inside a \`Popover.Trigger\` some other way (another component, a variable), nothing to do. Otherwise rebuild the panel with \`Popover.Trigger\` and \`Popover\` (guide A2.1)`
        );
      }
      return { kind: 'unchanged', warnings: [] };
    });
    return { kind: 'unchanged', warnings };
  },
};
