---
id: ADR-0011
status: accepted # accepted | superseded-by ADR-NNNN
date: 2026-12-01
applies_to:
  - 'packages/components/src/Divider/Divider.tsx'
  - 'packages/components/src/Stack/Stack.tsx'
  - 'packages/components/src/Dialog/DialogContent.tsx'
  - 'packages/components/src/Drawer/DrawerContent.tsx'
  - 'packages/components/src/Tray/TrayContent.tsx'
  - 'packages/components/src/Card/CardContent.tsx'
  - 'packages/components/src/Panel/PanelContent.tsx'
  - 'packages/components/src/Panel/PanelCollapsibleContent.tsx'
  - 'packages/components/src/Form/Form.tsx'
  - 'themes/theme-rui/src/ui.css'
---

# 0011. A top-level Divider breaks out of its content part's padding automatically

## Context

Dialog, Drawer, Tray, Card and Panel pad their content part on both sides. The surface's own lines (the header divider, the line above the actions) run edge to edge. A `<Divider />` placed between sections of the content stopped short of the edges, so the two read as different kinds of line. Core's bulk edit drawer (DST-1799) hit this and removed its divider.

`bleed` did not help. It drops the padding for all content, and only `Accordion`, `Table` and `ListView` read `--bleed-px` to put their own inset back. Plain content needs a padding wrapper around every section.

Most design systems make an edge-to-edge divider opt-in: MUI's `Divider variant="fullWidth"`, Wix's `Card.Divider`, ServiceNow's full-width card divider setting, Polaris `Bleed` (now a `padding="none"` section), Radix Themes `Inset`, Chakra `Bleed`. Mantine is the exception. `Card.Section` gets negative margins automatically, but only as a direct child of `Card`.

## Decision

A horizontal `Divider` must break out of its content part's inline padding when it is a direct child of the content part, or a direct child of a stretched `Stack` that is a direct child of the content part. A `<form>` that is a direct child of the content part is passed through: the same two cases apply inside it. Anything nested deeper keeps the inset.

- Content parts (`Dialog.Content`, `Drawer.Content`, `Tray.Content`, `Card.Content`, `Panel.Content`, `Panel.CollapsibleContent`) publish their inline padding as `--content-px`, `0px` under `bleed`. It is internal, not documented API. Dialog, Drawer and Tray take it from the theme's `ui-surface-content` utility, which pads with the same variable, so the padding and the value the divider reads cannot drift apart.
- Depth is matched with CSS child selectors, following [ADR-0005](0005-css-layout-over-children-manipulation.md). The selector lives in one `ui-content-divider` utility in `themes/theme-rui/src/ui.css`, which the content parts apply by name, the way `SearchField` applies `ui-touch-hitbox`. Shared CSS behaviour lives there, and plain CSS keeps a multi-path selector readable where a Tailwind arbitrary variant would not.
- `Divider` carries a `data-divider` marker and `data-orientation`, the same orientation attribute `RadioGroup` and `CheckboxGroup` expose. RAC renders a horizontal `Separator` as a bare `<hr>` with neither `role` nor `aria-orientation`, so the ARIA attributes cannot be selected.
- The content part only hands the divider a value: it sets `--divider-mx` to `--content-px` on matched dividers, and `Divider` sizes itself from it (negative inline margin, matching `min-width`). The geometry stays in one component, and no selector has to override `Divider`'s own width.
- Forms are matched by the `form` tag, so a raw `<form>` and Marigold's `Form` both count. A `Form` with a `maxWidth` other than `full` (it carries `data-max-width`) is not passed through, because the divider would overshoot the narrower form on one side. A form groups fields for submission, not for layout, and wrapping content in one is the normal pattern in Core's dialogs and drawers. The DST-1799 bulk edit dialog had its divider at `content > form > Stack > Divider`, which the rule would otherwise have missed.
- `Stack` carries `data-stack` and `data-align-x`. Only `data-align-x=stretch` passes the break-out through. An explicit `alignX="stretch"` is the default and behaves the same.

## Alternatives rejected

- **Docs guidance only.** It leaves the problem with every consumer, and the consumers who hit it (often through AI agents) removed the divider instead.
- **An opt-in `variant` or a dedicated divider part.** The majority approach elsewhere, but nobody reaches for an opt-in they don't know about, and most dividers in content sit at the top level, where edge to edge is what people want.
- **Breaking out at any depth.** A divider inside `Columns`, `Inset` or a nested `Card` would overflow its own column.
- **A React context passed through one `Stack` level.** A context reaches every descendant, so every layout component (`Columns`, `Inset`, `Tiles`, a consumer's own wrapper) would have to reset it, and missing one overflows.
- **Matching a bare `hr`.** It would also widen hand-written rules and rich-text output, which this decision does not cover.
- **Reusing `--bleed-px`.** It means the opposite: set only when bled, cleared otherwise.

## Consequences

- Existing dividers at the top level of a content part change appearance without a code change. There is no opt-out prop. Wrapping a divider in its own element keeps the inset.
- The behaviour depends on DOM position. A wrapper element other than a form around a divider (a fragment is fine, a `<div>` is not) silently turns it off. Mantine has the same caveat. The Divider docs say so.
- `Stack` and `Divider` gain two data attributes each, `Form` one. They are styling hooks, not documented API, but removing them changes appearance.
- A new content part has to publish `--content-px` and apply `ui-content-divider`, or its dividers stay inset. A custom theme without the utility keeps every divider inset.
