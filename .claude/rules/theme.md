---
paths:
  - 'themes/**'
---

# Theme rules

`themes/theme-rui` is the only theme. It is published, so a renamed token or removed variant is
a breaking change for consumers. Ask before making one, and target the next major's branch
(`.claude/rules/components.md`, "Public API is the product").

| File                              | Holds                                                              |
| --------------------------------- | ------------------------------------------------------------------ |
| `src/tokens.css`                  | Every design token, as one Tailwind v4 `@theme static` block       |
| `src/components/<Name>.styles.ts` | Per-component styles, one `cva` per slot                           |
| `src/components/index.ts`         | Re-exports every style file. Add new ones here                     |
| `src/ui.css`                      | `ui-*` utilities shared across components (focus, surface, hitbox) |
| `src/variants.css`                | Custom Tailwind variants                                           |
| `src/theme.css`, `src/styles.css` | Consumer entry points. Rarely edited                               |
| `src/appearances.ts`              | **Generated** by the build and gitignored. Never edit              |
| `src/augmentation.d.{mts,cts}`    | **Generated** too: the values the component props suggest          |

## Style files

```ts
import { type ThemeComponent, cva } from '@marigold/system';

export const Badge: ThemeComponent<'Badge'> = cva({
  base: ['inline-flex items-center rounded-full text-xs font-medium'],
  variants: {
    variant: { default: 'bg-muted text-foreground', primary: 'bg-primary text-primary-foreground' },
    size: { default: '', inline: 'h-4 px-1.5' },
  },
  defaultVariants: { variant: 'default', size: 'default' },
});
```

- Use semantic tokens (`bg-primary`, `text-foreground`, `border-border`). Do not hard-code a
  palette colour or an arbitrary value where a token exists. If the token is missing, add it to
  `tokens.css` and say so in the changeset.
- **Spacing** (`.memory/adr/0012-component-spacing-scale.md`): new padding uses the Inset
  tokens (`p-squish-relaxed`, `stretch-regular`), or the plain scale where no token fits a
  one-sided value. Never a Relation token (`related`, `group`): space between components is set
  by the layout. Offsets, gaps, sizes and line heights use the plain Tailwind scale.
- **No z-index here.** Stacking order belongs to the component (`pnpm check:theme-zindex`).
- Slot names must match the component's entry in `packages/system/src/types/theme.ts`.
- **A new `variant` or `size` value goes in the style file, never in the component's props.** The
  build passes it on to the prop types through `typeAugmentations` in
  `themes/theme-rui/scripts/build-appearances.mjs`:
  - The component has an entry there: nothing else to do. If the entry lists its values
    (`Menu`, `MenuItem`), add the new one to that list. `ButtonGroup` has its list in
    `sharedAppearances`, in the same file.
  - It has no entry, or the build says the interface is missing: declare the interface in
    `packages/components/src/variants.ts`, use it in the component's prop type and add the
    entry if there is none.
- A component without its own style file shares one: see `sharedAppearances` in the same script.

## Seeing a change

- Storybook reads theme source directly.
- The docs site reads the built theme: `pnpm build:themes`, which also regenerates
  `appearances.ts` for the docs' variant pickers.
- Visual changes are guarded by Chromatic. Running it costs snapshot quota, so ask first.
