---
'@marigold/components': minor
---

feat(DST-1983): `variant` and `size` suggest the values of the theme you use

`variant` and `size` no longer carry a fixed list of values. Each is typed from an interface, such as `ButtonVariants` and `ButtonSizes`, that the theme fills. Your editor suggests the active theme's values, and any other string still typechecks as a prop value.

If you derive types from these props, for example `Record<NonNullable<TableProps['variant']>, string>` or `Extract<ButtonProps['variant'], 'primary'>`, they now follow the theme's values instead of the old fixed list. Without the theme loaded they contain no values at all.

To get suggestions for values you add with `extendTheme`, or for a theme maintained outside Marigold, declare them on `'@marigold/components'`:

```ts
export {}; // the file must be a module, or this replaces @marigold/components

declare module '@marigold/components' {
  interface ButtonVariants {
    tertiary: true;
  }
}
```

Without any declaration the props are plain strings.
