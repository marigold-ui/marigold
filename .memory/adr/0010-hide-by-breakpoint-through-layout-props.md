---
id: ADR-0010
status: accepted # accepted | superseded-by ADR-NNNN
date: 2026-11-30
applies_to:
  - 'packages/components/src/utils/styleProps.ts'
  - 'packages/components/src/{Stack,Inline,Columns,Tiles,Inset,Center,Aside,Container,Grid,Scrollable}/*.tsx'
---

# 0010. Hide content by breakpoint through props on layout components

## Context

Apps need to show or hide parts of a layout by screen size, for example a label in the top bar that has no room on a phone. Marigold offered two ways, and both were wrong for this job.

`useSmallScreen()` and `useResponsiveValue()` only run in the browser. On the server they assume a desktop screen, so content hidden with them is in the server-rendered HTML and flashes on phones until the page hydrates. The TopNavigation docs recommended them for exactly this case, and agents follow the docs literally.

The only flash-free way was a raw Tailwind class such as `max-sm:hidden`. Components don't take `className`, and apps are not supposed to use raw classes, so apps either lived with the flash or broke the rule. The docs examples shell needed three such wrappers.

## Decision

The ten layout components (`Stack`, `Inline`, `Columns`, `Tiles`, `Inset`, `Center`, `Aside`, `Container`, `Grid`, `Scrollable`) take `hideBelow` and `hideAbove`, valued by the breakpoint names `sm` to `2xl`. They compile against the theme CSS's `--breakpoint-*` variables, not `theme.screens`, so in a theme whose `screens` differ from its CSS the props and the hooks would switch at different widths. They map to `max-*:hidden` and `*:hidden` through one shared map in `packages/components/src/utils/styleProps.ts`. The map must hold literal class strings, so Tailwind's scanner finds them in a consumer build. `Split` does not get the props, because it is only a spacer.

The hooks stay the tool for changing a value, such as a prop, or for content that must not load at all on some screens. Hidden content stays mounted.

## Alternatives rejected

- **A standalone `Hidden` component.** It adds a wrapper element wherever it is used, which can break a flex or grid layout, and a second way to do the same thing. It can be added later, with `display: contents`, if a real case shows that wrapping in a layout component breaks the layout. Adding it later is not breaking.
- **Fixing the hooks to be correct on the server.** The server does not know the screen width. Any default is wrong for some visitors, so the flash moves instead of going away.
- **`hideFrom` and `hideAt` as names.** `hideAt` would clash with `Columns`' `collapseAt`, which means "at this width or below". `hideBelow` and `hideAbove` say the side of the breakpoint in the name, like Atlassian's `above`/`below` and Chakra's `hideBelow`.
- **Responsive values for every layout prop** (spacing, alignment, direction). A far larger API. Hiding is the case apps need now, and it stays a separate follow-up.

## Consequences

Hiding by breakpoint needs no hook and no raw class, and it is correct in server-rendered HTML.

The element that gets hidden must be a layout component. When the same element also has to place itself in its parent, for example `col-span-full` in a grid or `min-w-0` in a flex row, a layout component cannot carry that, and a raw class is still needed. The examples shell keeps two such wrappers in `docs/app/(examples)/_shared/shell-layout.tsx`. An empty outer wrapper with the hidden layout component inside does not work, because the wrapper still takes the parent's gap.

`display: none` also hides the content from screen readers. That is right for content hidden because it doesn't fit, and wrong for content meant only to be read aloud, which needs `VisuallyHidden`.

`TopNavigation.Middle` and `TopNavigation.End` render a `<nav>` landmark that stays empty when their content is hidden. That is DST-2028.
