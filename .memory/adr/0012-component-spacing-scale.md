---
id: ADR-0012
status: accepted # accepted | superseded-by ADR-NNNN
date: 2026-12-08
applies_to:
  - 'themes/theme-rui/src/components/**'
---

# 0012. Component styles use inset tokens for padding and the plain Tailwind scale for everything else

## Context

theme-rui has two sets of semantic spacing tokens in `themes/theme-rui/src/tokens.css`. The Relation tokens (`tight`, `related`, `regular`, `group`, `section`) describe how closely two elements belong together. The Inset tokens (`padding-*`, `square-*`, `squish-*`, `stretch-*`, each from `tight` to `loose`) describe the padding inside a surface. The Spacing page (`docs/content/foundations/spacing`) explains both, but nothing said which of them a component's own styles may use.

Half of a pattern already existed. No component style uses a Relation token, and offsets, gaps between an icon and its label, sizes and line heights use the plain Tailwind scale (`mt-1`, `gap-2`, `leading-snug`). Padding is not consistent. Only four style files use an Inset token: `Button` and `Menu` pad with `p-squish-relaxed`, and `ListView` and `SelectList` with `stretch-regular` and `square-relaxed`. Most other styles pad with the plain scale, including the `small` and `large` sizes of `Button` and `Menu` (`px-3`, `px-8`), `Menu` items (`p-2`) and `Dialog` (`px-6 pt-6 pb-1`). Only the people who wrote those styles knew which parts were deliberate. In the review of [PR #6208](https://github.com/marigold-ui/marigold/pull/6208) ([DST-2017](https://reservix.atlassian.net/browse/DST-2017)), a reviewer took `mt-1` and `leading-tight`/`leading-snug` in `Page.styles.ts` for design tokens and asked whether components should use the semantic spacing tokens. Contributors and AI agents had nothing to check against.

theme-rui has no typography tokens of its own either. `tokens.css` says so: type scale, weight, leading and tracking are Tailwind's defaults. So `leading-snug` is Tailwind's 1.375, not a theme decision.

## Decision

- Component styles must not use the Relation tokens. Space between things is a layout decision. It belongs to whoever composes the page, who sets it through the `space` prop on `Stack`, `Inline` and the other layout components.
- A component's own padding must use the Inset tokens. That is how a component declares its own density, and it keeps padding consistent between components. This is the rule for new and changed padding. Existing styles that pad with the plain scale are not violations until someone touches them.
- Padding that no Inset token can express, one-sided or asymmetric padding like `Dialog`'s `pt-6 pb-1`, uses the plain Tailwind scale.
- Everything else a component sets itself (small offsets, gaps between its parts, sizes, line heights) uses the plain Tailwind scale. Those values are internal details of one component, not a shared vocabulary.
- theme-rui defines no typography tokens. Type scale, weight, leading and tracking come from Tailwind's defaults.

The Component Principles page (`docs/content/foundations/component-principles`) states the rule for contributors and consumers. This record keeps the reasons.

## Alternatives rejected

- **Semantic tokens everywhere, including inside components.** A component would need a Relation token for the 4px between an icon and its label. The Relation scale has five steps meant for the space between elements of a page, so most internal values would either map to a token that means something else or need a new one. A token named `related` inside a button also says nothing a reader can act on.
- **A separate component-spacing token set** (`--spacing-component-gap-sm` and so on). It would add a third vocabulary that duplicates the Tailwind scale value for value. Changing one of these tokens would change many components at once, which nobody wants for values that are tuned per component.
- **The plain Tailwind scale for everything, padding included.** Padding is the one internal value that has to stay consistent between components: a Button next to a Select has to look like it belongs. The Inset tokens exist for exactly that, and Button, Menu, ListView and SelectList already use them.

## Consequences

- A contributor or an agent can check a component style against three short rules instead of asking.
- Spacing between components can't be changed from inside a component. A consumer who wants more room around a component wraps it in a layout component and sets `space`. That is intended.
- Internal values stay hard-coded per component. Changing the gap between every icon and its label in the system means editing each style file. A token would make that one edit, but it hasn't been needed so far.
- Existing styles were not audited against the rule (DST-2046 left that out), and no lint rule or repo guard enforces it. A violation is only caught in review.
