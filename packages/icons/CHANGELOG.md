# @marigold/icons

## 2.0.7-beta.2

### Patch Changes

- Updated dependencies [83d3e3a]
- Updated dependencies [83d3e3a]
  - @marigold/system@19.0.0-beta.2

## 2.0.7-beta.1

### Patch Changes

- Updated dependencies [e1c21d5]
  - @marigold/system@19.0.0-beta.1

## 2.0.7-beta.0

### Patch Changes

- Updated dependencies [d94a9a3]
- Updated dependencies [3b1173a]
- Updated dependencies [0ae0ce2]
- Updated dependencies [bfbfe77]
- Updated dependencies [6d5702b]
- Updated dependencies [3250bc7]
- Updated dependencies [db282aa]
- Updated dependencies [0d96d86]
  - @marigold/system@19.0.0-beta.0

## 2.0.9

### Patch Changes

- Updated dependencies [e834846]
  - @marigold/system@18.8.0

## 2.0.8

### Patch Changes

- @marigold/system@18.7.0

## 2.0.7

### Patch Changes

- @marigold/system@18.6.0

## 2.0.6

### Patch Changes

- 04f4206: docs(DST-1981): give the published packages a real README

  The README of each package was a single line. It now says what the package is, how to install and set it up, and where the documentation lives: the docs site, the Markdown version of every page, and the `marigold` CLI. The `@marigold/components` README also lists the conventions that differ from other React libraries, such as `disabled` instead of `isDisabled`, `onPress` instead of `onClick`, and no `className`. This is the first file an AI coding agent reads in `node_modules`, so it no longer has to guess.

- 4c5665a: refactor: clean up internal lint warnings

  `Breadcrumbs` now keys its items by their element key instead of their position, and `createFilledIcon` no longer uses `forwardRef`. Custom icons still forward `ref` to the `<svg>`. Nothing changes in how you use these components.

- Updated dependencies [04f4206]
- Updated dependencies [923cef8]
  - @marigold/system@18.5.0

## 2.0.5

### Patch Changes

- Updated dependencies [0154b3a]
  - @marigold/system@18.4.0

## 2.0.4

### Patch Changes

- Updated dependencies [5288355]
- Updated dependencies [164a8cd]
  - @marigold/system@18.3.1

## 2.0.3

### Patch Changes

- @marigold/system@18.3.0

## 2.0.2

### Patch Changes

- Updated dependencies [d7cf7e4]
- Updated dependencies [455eca2]
- Updated dependencies [165377c]
- Updated dependencies [23a7323]
- Updated dependencies [0c56a11]
  - @marigold/system@18.2.0

## 2.0.1

### Patch Changes

- Updated dependencies [17f9158]
  - @marigold/system@18.1.0

## 2.0.0

### Major Changes

- b7122c0: feat(DST-1213)!: migrate `@marigold/icons` to a `lucide-react` proxy with 13 custom icons.

  **BREAKING CHANGE**: All custom icons without a Lucide equivalent remain; icons with a Lucide equivalent have been removed. Consumers should import equivalents from the re-exported `lucide-react`, available through the same package:

  ```tsx
  // Before
  import { Search, Check, Add, Ticket, Seat, Deal } from '@marigold/icons';

  // After (Search, Check still work, re-exported from Lucide)
  import {
    Search,
    Check,
    Plus as Add,
    Ticket,
    Armchair as Seat,
    BadgePercent as Deal,
  } from '@marigold/icons';
  ```

  ## Using icons

  Always import from `@marigold/icons` (not directly from `lucide-react`). The package re-exports the entire Lucide catalogue plus the 13 retained custom icons:

  ```tsx
  import { DesignTicket, Search, Stadium } from '@marigold/icons';
  ```

  Pass `size` and `strokeWidth` as props. `size` is now serialized as a numeric attribute (`width="24"`) instead of `"24px"`:

  ```tsx
  <Search size={20} strokeWidth={1.5} />
  ```

  ### Coloring

  Style with Tailwind text utilities — icons inherit `currentColor`, so any `text-*` color (including theme tokens) flows through:

  ```tsx
  <TriangleAlert className="text-warning-accent" />
  <DesignTicket className="text-primary-700" />
  ```

  Avoid the `color` prop for theme tokens (Lucide reads it as a literal CSS color value, so `"warning"` won't resolve). Reserve `color`/`fill`/`stroke` for literal values like `var(--color-...)` or hex codes.

  ### Custom icons (filled vs. outline)

  11 of the 13 customs are filled silhouettes wrapped with a small helper that defaults `fill` and `stroke` to `currentColor` and couples the `color`, `fill`, and `stroke` props so they move together. Pass `stroke` explicitly to differentiate:

  ```tsx
  <DesignTicket fill="var(--color-destructive-accent)" />
  <DesignTicket
    fill="var(--color-destructive-accent)"
    stroke="var(--color-info-accent)"
  />
  ```

  `Instagram` and `Twitter` are stroke-based outlines and follow Lucide's standard `color` → `stroke` behavior.

  ### Accessibility

  Icons get `aria-hidden="true"` automatically when rendered without children or an `aria-*` attribute. Provide `aria-label` for standalone meaningful icons.

  ## Other changes
  - Custom icons share `LucideProps`, `<LucideProvider>` context, and ref forwarding with the re-exports.
  - Peer dependency narrowed to `react: >=19.0.0` (custom icons rely on React 19's ref-as-prop).

### Patch Changes

- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
  - @marigold/system@18.0.0

## 2.0.0-rc.5

### Patch Changes

- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
- Updated dependencies [b7122c0]
  - @marigold/system@18.0.0-rc.5

## 2.0.0-beta.4

### Patch Changes

- Updated dependencies [d72b30a]
- Updated dependencies [9b613e6]
- Updated dependencies [c20abe3]
- Updated dependencies [d72f464]
- Updated dependencies [0637671]
- Updated dependencies [dd044be]
- Updated dependencies [586ffd1]
- Updated dependencies [8418ee7]
- Updated dependencies [40b006e]
- Updated dependencies [106821a]
- Updated dependencies [766a46b]
  - @marigold/system@18.0.0-beta.4

## 2.0.0-beta.3

### Patch Changes

- Updated dependencies [141a2cc]
- Updated dependencies [0760ecc]
- Updated dependencies [4d20fb6]
- Updated dependencies [334688e]
  - @marigold/system@18.0.0-beta.3

## 2.0.0-beta.2

### Patch Changes

- Updated dependencies [9a407ef]
  - @marigold/system@18.0.0-beta.2

## 2.0.0-beta.1

### Major Changes

- a5678ed: feat(DST-1213)!: migrate `@marigold/icons` to a `lucide-react` proxy with 13 custom icons.

  **BREAKING CHANGE**: All custom icons without a Lucide equivalent remain; icons with a Lucide equivalent have been removed. Consumers should import equivalents from the re-exported `lucide-react`, available through the same package:

  ```tsx
  // Before
  import { Search, Check, Add, Ticket, Seat, Deal } from '@marigold/icons';

  // After (Search, Check still work, re-exported from Lucide)
  import {
    Search,
    Check,
    Plus as Add,
    Ticket,
    Armchair as Seat,
    BadgePercent as Deal,
  } from '@marigold/icons';
  ```

  ## Using icons

  Always import from `@marigold/icons` (not directly from `lucide-react`). The package re-exports the entire Lucide catalogue plus the 13 retained custom icons:

  ```tsx
  import { DesignTicket, Search, Stadium } from '@marigold/icons';
  ```

  Pass `size` and `strokeWidth` as props. `size` is now serialized as a numeric attribute (`width="24"`) instead of `"24px"`:

  ```tsx
  <Search size={20} strokeWidth={1.5} />
  ```

  ### Coloring

  Style with Tailwind text utilities — icons inherit `currentColor`, so any `text-*` color (including theme tokens) flows through:

  ```tsx
  <TriangleAlert className="text-warning-accent" />
  <DesignTicket className="text-primary-700" />
  ```

  Avoid the `color` prop for theme tokens (Lucide reads it as a literal CSS color value, so `"warning"` won't resolve). Reserve `color`/`fill`/`stroke` for literal values like `var(--color-...)` or hex codes.

  ### Custom icons (filled vs. outline)

  11 of the 13 customs are filled silhouettes wrapped with a small helper that defaults `fill` and `stroke` to `currentColor` and couples the `color`, `fill`, and `stroke` props so they move together. Pass `stroke` explicitly to differentiate:

  ```tsx
  <DesignTicket fill="var(--color-destructive-accent)" />
  <DesignTicket
    fill="var(--color-destructive-accent)"
    stroke="var(--color-info-accent)"
  />
  ```

  `Instagram` and `Twitter` are stroke-based outlines and follow Lucide's standard `color` → `stroke` behavior.

  ### Accessibility

  Icons get `aria-hidden="true"` automatically when rendered without children or an `aria-*` attribute. Provide `aria-label` for standalone meaningful icons.

  ## Other changes
  - Custom icons share `LucideProps`, `<LucideProvider>` context, and ref forwarding with the re-exports.
  - Peer dependency narrowed to `react: >=19.0.0` (custom icons rely on React 19's ref-as-prop).

### Patch Changes

- Updated dependencies [727163c]
- Updated dependencies [4742e8e]
- Updated dependencies [2d9d6fd]
  - @marigold/system@18.0.0-beta.1

## 1.3.39-beta.0

### Patch Changes

- Updated dependencies [adb8a18]
- Updated dependencies [f629319]
- Updated dependencies [93f9ef1]
- Updated dependencies [8326bf7]
- Updated dependencies [20a42b0]
- Updated dependencies [724f0ce]
- Updated dependencies [de34b15]
  - @marigold/system@18.0.0-beta.0

## 1.3.45

### Patch Changes

- @marigold/system@17.9.1

## 1.3.44

### Patch Changes

- @marigold/system@17.9.0

## 1.3.43

### Patch Changes

- @marigold/system@17.8.0

## 1.3.42

### Patch Changes

- @marigold/system@17.7.0

## 1.3.41

### Patch Changes

- Updated dependencies [9436cbc]
- Updated dependencies [a289d42]
  - @marigold/system@17.6.0

## 1.3.40

### Patch Changes

- Updated dependencies [c65d2a7]
  - @marigold/system@17.5.1

## 1.3.39

### Patch Changes

- Updated dependencies [727163c]
- Updated dependencies [4742e8e]
- Updated dependencies [de34b15]
  - @marigold/system@17.5.0

## 1.3.38

### Patch Changes

- d341a9d: Fix CJS export paths pointing to non-existent `.js` files. Since tsdown 0.16.0, output uses `.cjs` extensions but `main`, `types`, and `exports` fields were never updated to match.
- Updated dependencies [bbf0832]
- Updated dependencies [d341a9d]
- Updated dependencies [f560d95]
  - @marigold/system@17.4.0

## 1.3.37

### Patch Changes

- @marigold/system@17.3.1

## 1.3.36

### Patch Changes

- @marigold/system@17.3.0

## 1.3.35

### Patch Changes

- @marigold/system@17.2.1

## 1.3.34

### Patch Changes

- cf56729: Add explicit `types` condition to package exports for reliable type resolution.
- Updated dependencies [91eb222]
- Updated dependencies [ed928a0]
- Updated dependencies [cf56729]
- Updated dependencies [7ca2eb1]
- Updated dependencies [beebd7c]
- Updated dependencies [b115fda]
- Updated dependencies [61bfc60]
- Updated dependencies [c3bf8e4]
- Updated dependencies [d963df2]
  - @marigold/system@17.2.0

## 1.3.33

### Patch Changes

- Updated dependencies [fd1b092]
  - @marigold/system@17.1.0

## 1.3.32

### Patch Changes

- @marigold/system@17.0.1

## 1.3.31

### Patch Changes

- Updated dependencies [01e6bdb]
- Updated dependencies [5a90757]
- Updated dependencies [0c00d1d]
- Updated dependencies [8dd0455]
- Updated dependencies [8a70185]
  - @marigold/system@17.0.0

## 1.3.30

### Patch Changes

- Updated dependencies [89acee4]
- Updated dependencies [4ac589b]
- Updated dependencies [c5bd98b]
  - @marigold/system@16.1.0

## 1.3.29

### Patch Changes

- @marigold/system@16.0.1

## 1.3.28

### Patch Changes

- Updated dependencies [b947276]
- Updated dependencies [98bf929]
- Updated dependencies [f10119a]
- Updated dependencies [4eebff4]
  - @marigold/system@16.0.0

## 1.3.27

### Patch Changes

- @marigold/system@15.4.3

## 1.3.26

### Patch Changes

- @marigold/system@15.4.2

## 1.3.25

### Patch Changes

- @marigold/system@15.4.1

## 1.3.24

### Patch Changes

- Updated dependencies [f621653]
- Updated dependencies [77e0417]
  - @marigold/system@15.4.0

## 1.3.23

### Patch Changes

- Updated dependencies [97adc14]
- Updated dependencies [4ccbec2]
  - @marigold/system@15.3.0

## 1.3.22

### Patch Changes

- @marigold/system@15.2.0

## 1.3.21

### Patch Changes

- Updated dependencies [a3ddf47]
- Updated dependencies [0583b77]
  - @marigold/system@15.1.0

## 1.3.20

### Patch Changes

- @marigold/system@15.0.2

## 1.3.19

### Patch Changes

- Updated dependencies [00d230a]
  - @marigold/system@15.0.1

## 1.3.18

### Patch Changes

- Updated dependencies [2a64b4f]
- Updated dependencies [82370d2]
- Updated dependencies [80a4427]
- Updated dependencies [62ac4b8]
  - @marigold/system@15.0.0

## 1.3.17

### Patch Changes

- 81f1c9d: fix broken release
- Updated dependencies [81f1c9d]
  - @marigold/system@14.1.1

## 1.3.16

### Patch Changes

- Updated dependencies [cc493fc]
- Updated dependencies [930e633]
- Updated dependencies [2163518]
  - @marigold/system@14.1.0

## 1.3.15

### Patch Changes

- @marigold/system@14.0.0

## 1.3.14

### Patch Changes

- Updated dependencies [d224a2f]
  - @marigold/system@13.0.0

## 1.3.13

### Patch Changes

- Updated dependencies [a6bcd89]
  - @marigold/system@12.0.5

## 1.3.12

### Patch Changes

- Updated dependencies [6c230c7]
  - @marigold/system@12.0.4

## 1.3.11

### Patch Changes

- Updated dependencies [12b00ed]
  - @marigold/system@12.0.3

## 1.3.10

### Patch Changes

- Updated dependencies [0bca5d8]
- Updated dependencies [ca26659]
  - @marigold/system@12.0.2

## 1.3.9

### Patch Changes

- Updated dependencies [0e8211b]
  - @marigold/system@12.0.1

## 1.3.8

### Patch Changes

- Updated dependencies [438b959]
- Updated dependencies [fe4b9de]
- Updated dependencies [4e0971e]
  - @marigold/system@12.0.0

## 1.3.7

### Patch Changes

- Updated dependencies [8dab2e6]
- Updated dependencies [c9b95bc]
- Updated dependencies [2a87f43]
  - @marigold/system@11.5.0

## 1.3.6

### Patch Changes

- Updated dependencies [81b2216]
- Updated dependencies [953cf3d]
  - @marigold/system@11.4.1

## 1.3.5

### Patch Changes

- @marigold/system@11.4.0

## 1.3.4

### Patch Changes

- Updated dependencies [611c2e8]
  - @marigold/system@11.3.0

## 1.3.3

### Patch Changes

- Updated dependencies [3d1f8c6]
  - @marigold/system@11.2.3

## 1.3.2

### Patch Changes

- Updated dependencies [91c72e8]
  - @marigold/system@11.2.2

## 1.3.1

### Patch Changes

- @marigold/system@11.2.1

## 1.3.0

### Minor Changes

- c387b43: feat: allow React >=17.0.0

### Patch Changes

- c387b43: feat: allow React >=17.0.0
- Updated dependencies [c387b43]
- Updated dependencies [a31881d]
- Updated dependencies [c387b43]
  - @marigold/system@11.2.0

## 1.2.69

### Patch Changes

- Updated dependencies [be665e7]
  - @marigold/system@11.1.1

## 1.2.68

### Patch Changes

- Updated dependencies [fd96b48]
  - @marigold/system@11.1.0

## 1.2.67

### Patch Changes

- @marigold/system@11.0.2

## 1.2.66

### Patch Changes

- @marigold/system@11.0.1

## 1.2.65

### Patch Changes

- Updated dependencies [964e025]
  - @marigold/system@11.0.0

## 1.2.64

### Patch Changes

- @marigold/system@10.2.1

## 1.2.63

### Patch Changes

- @marigold/system@10.2.0

## 1.2.62

### Patch Changes

- @marigold/system@10.1.3

## 1.2.61

### Patch Changes

- @marigold/system@10.1.2

## 1.2.60

### Patch Changes

- Updated dependencies [85e8cba]
  - @marigold/system@10.1.1

## 1.2.59

### Patch Changes

- Updated dependencies [ebc53cb]
  - @marigold/system@10.1.0

## 1.2.58

### Patch Changes

- Updated dependencies [caefbe4]
- Updated dependencies [6687af7]
- Updated dependencies [45fb3c4]
  - @marigold/system@10.0.0

## 1.2.57

### Patch Changes

- Updated dependencies []:
  - @marigold/system@9.0.2

## 1.2.56

### Patch Changes

- Updated dependencies []:
  - @marigold/system@9.0.1

## 1.2.55

### Patch Changes

- Updated dependencies []:
  - @marigold/system@9.0.0

## 1.2.54

### Patch Changes

- Updated dependencies []:
  - @marigold/system@8.0.2

## 1.2.53

### Patch Changes

- Updated dependencies [[`a02f284`](https://github.com/marigold-ui/marigold/commit/a02f284baa1e4bc78dbad960377810a1665a5c49)]:
  - @marigold/system@8.0.1

## 1.2.52

### Patch Changes

- [#3937](https://github.com/marigold-ui/marigold/pull/3937) [`2658e2f`](https://github.com/marigold-ui/marigold/commit/2658e2f075c9aaae89b5817a864313f887c1a8fe) Thanks [@sarahgm](https://github.com/sarahgm)! - [DSTSUP-79]feat: add new icon for download

- Updated dependencies [[`2cde433`](https://github.com/marigold-ui/marigold/commit/2cde433e21bc49e378b96c9d812baf21914cf382), [`0773aa8`](https://github.com/marigold-ui/marigold/commit/0773aa8cd6ee71faf4f0d04f80f33cbe7fc56202), [`5977cba`](https://github.com/marigold-ui/marigold/commit/5977cba2ce729ea32f9db869e9c19e16032e58ec), [`3f7a4ec`](https://github.com/marigold-ui/marigold/commit/3f7a4ec80a4b56fea3c63e44b71ad86fa36e3d75)]:
  - @marigold/system@8.0.0

## 1.2.51

### Patch Changes

- Updated dependencies []:
  - @marigold/system@7.8.2

## 1.2.50

### Patch Changes

- Updated dependencies []:
  - @marigold/system@7.8.1

## 1.2.49

### Patch Changes

- Updated dependencies [[`8c4631f`](https://github.com/marigold-ui/marigold/commit/8c4631f53744e9316f4d6ae325602de8287bbe86)]:
  - @marigold/system@7.8.0

## 1.2.48

### Patch Changes

- Updated dependencies []:
  - @marigold/system@7.7.2

## 1.2.47

### Patch Changes

- Updated dependencies []:
  - @marigold/system@7.7.1

## 1.2.46

### Patch Changes

- [#3880](https://github.com/marigold-ui/marigold/pull/3880) [`4a59427`](https://github.com/marigold-ui/marigold/commit/4a59427fc1d4c14b1971c07778de1977cdde5dda) Thanks [@sebald](https://github.com/sebald)! - chore: cleanup peerdeeps

- Updated dependencies [[`72ece08`](https://github.com/marigold-ui/marigold/commit/72ece08fe8009ee19b05c2ad8796658dfa91ebb8), [`4a59427`](https://github.com/marigold-ui/marigold/commit/4a59427fc1d4c14b1971c07778de1977cdde5dda)]:
  - @marigold/system@7.7.0

## 1.2.45

### Patch Changes

- Updated dependencies []:
  - @marigold/system@7.6.0

## 1.2.44

### Patch Changes

- Updated dependencies []:
  - @marigold/system@7.5.4

## 1.2.43

### Patch Changes

- Updated dependencies []:
  - @marigold/system@7.5.3

## 1.2.42

### Patch Changes

- Updated dependencies []:
  - @marigold/system@7.5.2

## 1.2.41

### Patch Changes

- Updated dependencies [[`fba5e92`](https://github.com/marigold-ui/marigold/commit/fba5e92e8e70de0c3a65696cd2c462b6dfa7819e)]:
  - @marigold/system@7.5.1

## 1.2.40

### Patch Changes

- Updated dependencies [[`5643257`](https://github.com/marigold-ui/marigold/commit/5643257afd66f093b45ca303876085b4c2b80e32), [`07d9277`](https://github.com/marigold-ui/marigold/commit/07d927746893c846200c2ca6ee6977d50a4ed5a4)]:
  - @marigold/system@7.5.0

## 1.2.39

### Patch Changes

- Updated dependencies [[`4d2f94f`](https://github.com/marigold-ui/marigold/commit/4d2f94fcfe17d510298ef0e545736f6dfd6b5992)]:
  - @marigold/system@7.4.0

## 1.2.38

### Patch Changes

- Updated dependencies []:
  - @marigold/system@7.3.3

## 1.2.37

### Patch Changes

- Updated dependencies []:
  - @marigold/system@7.3.2

## 1.2.36

### Patch Changes

- [#3672](https://github.com/marigold-ui/marigold/pull/3672) [`f8ed8d1`](https://github.com/marigold-ui/marigold/commit/f8ed8d13ef4bfcbe150cf1ffcfefff0aee233e8a) Thanks [@sarahgm](https://github.com/sarahgm)! - [DSTSUP-32]feat: add new icons to marigold

- Updated dependencies [[`63d407e`](https://github.com/marigold-ui/marigold/commit/63d407e11c8ec31ce5375868f174b306d5cda8f1)]:
  - @marigold/system@7.3.1

## 1.2.35

### Patch Changes

- Updated dependencies [[`b4999d8`](https://github.com/marigold-ui/marigold/commit/b4999d8ecc9118df94b57f03dd67a80df4af7576)]:
  - @marigold/system@7.3.0

## 1.2.34

### Patch Changes

- Updated dependencies [[`7a8d40a`](https://github.com/marigold-ui/marigold/commit/7a8d40abdeb34d28cab0771269e1cfc6b7f4b1f0), [`9f1ae32`](https://github.com/marigold-ui/marigold/commit/9f1ae32297f6e5d3c08ce861b4e497a15bf06b37)]:
  - @marigold/system@7.2.0

## 1.2.33

### Patch Changes

- Updated dependencies [[`47f300029`](https://github.com/marigold-ui/marigold/commit/47f3000292bb387cba4f904e729b55792864832b), [`535d1088b`](https://github.com/marigold-ui/marigold/commit/535d1088b5d0de60ec07e72d2b5faac7b918ad01)]:
  - @marigold/system@7.1.0

## 1.2.32

### Patch Changes

- Updated dependencies [[`72125e114`](https://github.com/marigold-ui/marigold/commit/72125e11492d60f08665054e4427de24cde337be)]:
  - @marigold/system@7.0.0

## 1.2.31

### Patch Changes

- Updated dependencies [[`cdc17ee83`](https://github.com/marigold-ui/marigold/commit/cdc17ee83771dc367d29126903feca831c43a421)]:
  - @marigold/system@6.11.0

## 1.2.30

### Patch Changes

- Updated dependencies [[`14f5d5d30`](https://github.com/marigold-ui/marigold/commit/14f5d5d301f6e2dd49667439ecda54c2ce7d08a7)]:
  - @marigold/system@6.10.0

## 1.2.29

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.9.1

## 1.2.28

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.9.0

## 1.2.27

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.8.0

## 1.2.26

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.7.0

## 1.2.25

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.6.4

## 1.2.24

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.6.3

## 1.2.23

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.6.2

## 1.2.22

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.6.1

## 1.2.21

### Patch Changes

- Updated dependencies [[`7704debbe`](https://github.com/marigold-ui/marigold/commit/7704debbea339917eedf8182e2e5986798b34aff)]:
  - @marigold/system@6.6.0

## 1.2.20

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.5.1

## 1.2.19

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.5.0

## 1.2.18

### Patch Changes

- Updated dependencies [[`3e328198c`](https://github.com/marigold-ui/marigold/commit/3e328198ca5ab18ef4218c8252463ea5d76091bd), [`5a2a03ae0`](https://github.com/marigold-ui/marigold/commit/5a2a03ae0766a417c208c8624d8b6a0f370edcd9)]:
  - @marigold/system@6.4.0

## 1.2.17

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.3.1

## 1.2.16

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.3.0

## 1.2.15

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.2.6

## 1.2.14

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.2.5

## 1.2.13

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.2.4

## 1.2.12

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.2.3

## 1.2.11

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.2.2

## 1.2.10

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.2.1

## 1.2.9

### Patch Changes

- Updated dependencies []:
  - @marigold/system@6.2.0

## 1.2.8

### Patch Changes

- Updated dependencies [[`566ec30e4`](https://github.com/marigold-ui/marigold/commit/566ec30e43454719b05adc3d3ca3864887280546), [`989f094e7`](https://github.com/marigold-ui/marigold/commit/989f094e76510e9ff6f4f8d675a9dd6f768099da), [`8a4ef1805`](https://github.com/marigold-ui/marigold/commit/8a4ef1805a57a878f2f050c5523af2f921111bfd)]:
  - @marigold/system@6.1.0

## 1.2.7

### Patch Changes

- Updated dependencies [[`fd10c294a`](https://github.com/marigold-ui/marigold/commit/fd10c294a352642f1f98a8c2d70eb4fbd7d93a22)]:
  - @marigold/system@6.0.1

## 1.2.6

### Patch Changes

- Updated dependencies [[`79be927e6`](https://github.com/marigold-ui/marigold/commit/79be927e6b2f73c9f75487dfe14a3ce56444afaa)]:
  - @marigold/system@6.0.0

## 1.2.5

### Patch Changes

- Updated dependencies []:
  - @marigold/system@5.6.0

## 1.2.4

### Patch Changes

- Updated dependencies []:
  - @marigold/system@5.5.0

## 1.2.3

### Patch Changes

- Updated dependencies []:
  - @marigold/system@5.4.0

## 1.2.2

### Patch Changes

- Updated dependencies [[`aaf6b55c6`](https://github.com/marigold-ui/marigold/commit/aaf6b55c6c2b07f7baea9e7af1cab69e70c333e8), [`80cdbe062`](https://github.com/marigold-ui/marigold/commit/80cdbe062445b6c4b8073cb72976ce9ce4bcefb1)]:
  - @marigold/system@5.3.0

## 1.2.1

### Patch Changes

- Updated dependencies [[`f11e2d7db`](https://github.com/marigold-ui/marigold/commit/f11e2d7dbb3d6b4ee4b8651f48b52736f64fd778)]:
  - @marigold/system@5.2.0

## 1.2.0

### Minor Changes

- [#2788](https://github.com/marigold-ui/marigold/pull/2788) [`f5ec10d93`](https://github.com/marigold-ui/marigold/commit/f5ec10d93112677b9a5b1c6f41a4b334591f8544) Thanks [@sebald](https://github.com/sebald)! - feat: add new icons for battery status and wifi/mobile signal

### Patch Changes

- Updated dependencies [[`6d7d6f621`](https://github.com/marigold-ui/marigold/commit/6d7d6f621788dc42aadd2f38aa90abfdb9438364)]:
  - @marigold/system@5.1.0

## 1.1.17

### Patch Changes

- Updated dependencies [[`1ff29cc0c`](https://github.com/marigold-ui/marigold/commit/1ff29cc0ca5416eed14b54d0dda8ec1aad762cda)]:
  - @marigold/system@5.0.0

## 1.1.16

### Patch Changes

- Updated dependencies []:
  - @marigold/system@4.2.2

## 1.1.15

### Patch Changes

- Updated dependencies []:
  - @marigold/system@4.2.1

## 1.1.14

### Patch Changes

- Updated dependencies []:
  - @marigold/system@4.2.0

## 1.1.13

### Patch Changes

- Updated dependencies []:
  - @marigold/system@4.1.5

## 1.1.12

### Patch Changes

- Updated dependencies []:
  - @marigold/system@4.1.4

## 1.1.11

### Patch Changes

- Updated dependencies []:
  - @marigold/system@4.1.3

## 1.1.10

### Patch Changes

- [#2657](https://github.com/marigold-ui/marigold/pull/2657) [`fcc320db`](https://github.com/marigold-ui/marigold/commit/fcc320dba298105f5afa11fba624ee7eb50a78c1) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: add restart icon

- Updated dependencies [[`de5df9b6`](https://github.com/marigold-ui/marigold/commit/de5df9b649d2b8ddc840846e83efa7a33d1d8a5e)]:
  - @marigold/system@4.1.2

## 1.1.9

### Patch Changes

- Updated dependencies []:
  - @marigold/system@4.1.1

## 1.1.8

### Patch Changes

- Updated dependencies [[`312a23cf`](https://github.com/marigold-ui/marigold/commit/312a23cf95352beba4b2798a479fa9e0cdbfa20a), [`d250fc00`](https://github.com/marigold-ui/marigold/commit/d250fc0041f2beca498107d3e60e2d50e9ffb293)]:
  - @marigold/system@4.1.0

## 1.1.7

### Patch Changes

- [#2613](https://github.com/marigold-ui/marigold/pull/2613) [`02bd8efe`](https://github.com/marigold-ui/marigold/commit/02bd8efe1a5660910338a9f2cba39cc061588793) Thanks [@sarahgm](https://github.com/sarahgm)! - fix: icons support stroke currentColor

- Updated dependencies [[`be3f2060`](https://github.com/marigold-ui/marigold/commit/be3f20600b195f62d8d5bc1b784329d7bf152d9a), [`4554b26e`](https://github.com/marigold-ui/marigold/commit/4554b26ef49986d2ebf457cc000284db5d8d85e8)]:
  - @marigold/system@4.0.0

## 1.1.6

### Patch Changes

- Updated dependencies [[`d8fc387d`](https://github.com/marigold-ui/marigold/commit/d8fc387df8ce1afef229bc421ed5cee114e24190)]:
  - @marigold/system@3.0.6

## 1.1.5

### Patch Changes

- Updated dependencies []:
  - @marigold/system@3.0.5

## 1.1.4

### Patch Changes

- Updated dependencies []:
  - @marigold/system@3.0.4

## 1.1.3

### Patch Changes

- Updated dependencies []:
  - @marigold/system@3.0.3

## 1.1.2

### Patch Changes

- Updated dependencies [[`e65171c6`](https://github.com/marigold-ui/marigold/commit/e65171c6b30f0091491a7e0394e5ddafc0d72bf4), [`d9974f91`](https://github.com/marigold-ui/marigold/commit/d9974f91b03531ac46715a4cf85965141ee64dfd)]:
  - @marigold/system@3.0.2

## 1.1.1

### Patch Changes

- Updated dependencies []:
  - @marigold/system@3.0.1

## 1.1.0

### Minor Changes

- [#2493](https://github.com/marigold-ui/marigold/pull/2493) [`87600058`](https://github.com/marigold-ui/marigold/commit/87600058a47831759fb5a55048ce07a33c173f1b) Thanks [@sebald](https://github.com/sebald)! - feat: better `Logout` icon

### Patch Changes

- Updated dependencies [[`a795f29a`](https://github.com/marigold-ui/marigold/commit/a795f29ae0977ab5d386cba0e12be29457f748ff)]:
  - @marigold/system@3.0.0

## 1.0.5

### Patch Changes

- Updated dependencies [[`f76f4870`](https://github.com/marigold-ui/marigold/commit/f76f48703fc03f6ceae09ff5c0b8bd60ea811564), [`23a78264`](https://github.com/marigold-ui/marigold/commit/23a78264cf713ebf439c264a45ff946fd58472de), [`a4ccb92f`](https://github.com/marigold-ui/marigold/commit/a4ccb92f294129dce1dd050513044dbd7bd96e28)]:
  - @marigold/system@2.2.0

## 1.0.4

### Patch Changes

- [#2391](https://github.com/marigold-ui/marigold/pull/2391) [`d3143f65`](https://github.com/marigold-ui/marigold/commit/d3143f65fd4dc207d21006f21078b03c6123ff62) Thanks [@sebald](https://github.com/sebald)! - fix: remove responsivness from SVGs by default

- Updated dependencies [[`d3143f65`](https://github.com/marigold-ui/marigold/commit/d3143f65fd4dc207d21006f21078b03c6123ff62), [`f6b49c37`](https://github.com/marigold-ui/marigold/commit/f6b49c37a0293e4d060db292d22a085fcf0bbc65)]:
  - @marigold/system@2.1.3

## 1.0.3

### Patch Changes

- [#2370](https://github.com/marigold-ui/marigold/pull/2370) [`630d8026`](https://github.com/marigold-ui/marigold/commit/630d80269e8bdff5c2900d6366c9fe5cbdaebe5d) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: add eye icon

* [#2362](https://github.com/marigold-ui/marigold/pull/2362) [`294e31e3`](https://github.com/marigold-ui/marigold/commit/294e31e3c023cebd64f17a6e8cca97d78151f674) Thanks [@sarahgm](https://github.com/sarahgm)! - feat: new icon for logout

* Updated dependencies []:
  - @marigold/system@2.1.2

## 1.0.2

### Patch Changes

- Updated dependencies []:
  - @marigold/system@2.1.1

## 1.0.1

### Patch Changes

- Updated dependencies []:
  - @marigold/system@2.1.0

## 1.0.0

### Major Changes

- [#2280](https://github.com/marigold-ui/marigold/pull/2280) [`997ccfc1`](https://github.com/marigold-ui/marigold/commit/997ccfc1814a87b9f6b8b4f3716c88ec47554da2) Thanks [@sebald](https://github.com/sebald)! - feat: Improve naming of Arrow icons

  BREAKING: Arrows are now correctly named "chevron" and we removed the trailing A from the Arrows. e.g. `ArrowDownA` -> `ArrowDown` and `ArrowUp` -> `ChevronUp`

### Minor Changes

- [#2289](https://github.com/marigold-ui/marigold/pull/2289) [`13695db8`](https://github.com/marigold-ui/marigold/commit/13695db8db0d057afa68e1f93ad499c1096d969a) Thanks [@sebald](https://github.com/sebald)! - feat: `<SVG>` and Icons support refs and css prop

### Patch Changes

- [#2297](https://github.com/marigold-ui/marigold/pull/2297) [`f4f308e4`](https://github.com/marigold-ui/marigold/commit/f4f308e4ce390cf1a4f055042498fe6787dd6879) Thanks [@sebald](https://github.com/sebald)! - fix: no fixed viewport for `<SVG>`

* [#2322](https://github.com/marigold-ui/marigold/pull/2322) [`406f186c`](https://github.com/marigold-ui/marigold/commit/406f186c7f91cebbf3d17795361807e902a4dfab) Thanks [@sebald](https://github.com/sebald)! - fix: set viewbox for `<Exlamation>`

* Updated dependencies [[`4c63400f`](https://github.com/marigold-ui/marigold/commit/4c63400fef291181f29f994c7f8a8b020772cbee), [`8e9ea3da`](https://github.com/marigold-ui/marigold/commit/8e9ea3daaa0b3ea666394badabcfc3e76eba5512), [`88a3d4b0`](https://github.com/marigold-ui/marigold/commit/88a3d4b030e67e46a4af429b01a884195601b7a2)]:
  - @marigold/system@2.0.0

## 0.7.7

### Patch Changes

- Updated dependencies [[`c60f8527`](https://github.com/marigold-ui/marigold/commit/c60f8527cc4d61c3b7d8eeb2ec29a0cd7679e8dc)]:
  - @marigold/system@1.3.0

## 0.7.6

### Patch Changes

- Updated dependencies []:
  - @marigold/system@1.2.2

## 0.7.5

### Patch Changes

- [#2164](https://github.com/marigold-ui/marigold/pull/2164) [`b43464fc`](https://github.com/marigold-ui/marigold/commit/b43464fce6f7e2662b27313c6f74190e8c0f540f) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: update to React 18

- Updated dependencies [[`b43464fc`](https://github.com/marigold-ui/marigold/commit/b43464fce6f7e2662b27313c6f74190e8c0f540f)]:
  - @marigold/system@1.2.1

## 0.7.4

### Patch Changes

- Updated dependencies [[`82c376a9`](https://github.com/marigold-ui/marigold/commit/82c376a9c34c69104456e6e356231132f53c3efe)]:
  - @marigold/system@1.2.0

## 0.7.3

### Patch Changes

- Updated dependencies []:
  - @marigold/system@1.1.1

## 0.7.2

### Patch Changes

- Updated dependencies []:
  - @marigold/system@1.1.0

## 0.7.1

### Patch Changes

- Updated dependencies [[`23c1a5ce`](https://github.com/marigold-ui/marigold/commit/23c1a5cece356465f07b7206a0fe0f65512f3350)]:
  - @marigold/system@1.0.1

## 0.7.0

### Minor Changes

- [#2048](https://github.com/marigold-ui/marigold/pull/2048) [`2ab80ae6`](https://github.com/marigold-ui/marigold/commit/2ab80ae677be0785cfa6e2bdf9f7ff2f3d38baec) Thanks [@sebald](https://github.com/sebald)! - refa: `<Select>`

### Patch Changes

- [#2043](https://github.com/marigold-ui/marigold/pull/2043) [`6a369f5f`](https://github.com/marigold-ui/marigold/commit/6a369f5f8e9f637e8aa9a560e63443e3d821c075) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: Message new styling

- Updated dependencies [[`02d13e84`](https://github.com/marigold-ui/marigold/commit/02d13e84a27ac075587f7278c8c858aeee884f64), [`2ab80ae6`](https://github.com/marigold-ui/marigold/commit/2ab80ae677be0785cfa6e2bdf9f7ff2f3d38baec), [`f5128944`](https://github.com/marigold-ui/marigold/commit/f512894439dff2b5769fe2e5aa23f61a28b3d14e), [`3abbc813`](https://github.com/marigold-ui/marigold/commit/3abbc8130c8b5156f3ca62f237dd59278354eb7c), [`3aa2c100`](https://github.com/marigold-ui/marigold/commit/3aa2c100fce8884cf0e1ae8e848516923f0d8456)]:
  - @marigold/system@1.0.0

## 0.7.0-beta.0

### Minor Changes

- [#2048](https://github.com/marigold-ui/marigold/pull/2048) [`2ab80ae6`](https://github.com/marigold-ui/marigold/commit/2ab80ae677be0785cfa6e2bdf9f7ff2f3d38baec) Thanks [@sebald](https://github.com/sebald)! - refa: `<Select>`

### Patch Changes

- [#2043](https://github.com/marigold-ui/marigold/pull/2043) [`6a369f5f`](https://github.com/marigold-ui/marigold/commit/6a369f5f8e9f637e8aa9a560e63443e3d821c075) Thanks [@sarahgm](https://github.com/sarahgm)! - refa: Message new styling

- Updated dependencies [[`02d13e84`](https://github.com/marigold-ui/marigold/commit/02d13e84a27ac075587f7278c8c858aeee884f64), [`2ab80ae6`](https://github.com/marigold-ui/marigold/commit/2ab80ae677be0785cfa6e2bdf9f7ff2f3d38baec), [`f5128944`](https://github.com/marigold-ui/marigold/commit/f512894439dff2b5769fe2e5aa23f61a28b3d14e), [`3abbc813`](https://github.com/marigold-ui/marigold/commit/3abbc8130c8b5156f3ca62f237dd59278354eb7c)]:
  - @marigold/system@1.0.0-beta.0

## 0.6.1

### Patch Changes

- Updated dependencies [[`424f1705`](https://github.com/marigold-ui/marigold/commit/424f1705159d7a03dce368adadbae152acc80687), [`dbc55934`](https://github.com/marigold-ui/marigold/commit/dbc55934775a6c2362525f0078ecf1595475ddc8), [`3dff2282`](https://github.com/marigold-ui/marigold/commit/3dff2282b75ca91547f478f3305b138d1d409670), [`7c1129dc`](https://github.com/marigold-ui/marigold/commit/7c1129dc140d435e5312f80a57fd48f8498c33ee)]:
  - @marigold/system@0.9.0

## 0.6.0

### Minor Changes

- [#1919](https://github.com/marigold-ui/marigold/pull/1919) [`5319745c`](https://github.com/marigold-ui/marigold/commit/5319745cbc20919a423dda49f4fb8ac4608009e1) Thanks [@sebald](https://github.com/sebald)! - feat: SVG supports size token from theme

### Patch Changes

- Updated dependencies [[`382ac6cc`](https://github.com/marigold-ui/marigold/commit/382ac6cca1865d033ba601ad269247f26ee0a13e), [`2f45aa5d`](https://github.com/marigold-ui/marigold/commit/2f45aa5d236f861ab8187a4a574a7113d6c1f1b8), [`5319745c`](https://github.com/marigold-ui/marigold/commit/5319745cbc20919a423dda49f4fb8ac4608009e1)]:
  - @marigold/system@0.8.0

## 0.5.1

### Patch Changes

- Updated dependencies []:
  - @marigold/system@0.7.0

## 0.5.0

### Minor Changes

- [#1842](https://github.com/marigold-ui/marigold/pull/1842) [`e053b7b9`](https://github.com/marigold-ui/marigold/commit/e053b7b903f02c56cf10e6b9aecbedd29399895d) Thanks [@ti10le](https://github.com/ti10le)! - feat: extend svg fill prop to handle theme color

### Patch Changes

- [#1844](https://github.com/marigold-ui/marigold/pull/1844) [`64b9089e`](https://github.com/marigold-ui/marigold/commit/64b9089ed2e1e35975472e342b02cda40f5de66f) Thanks [@sarahgm](https://github.com/sarahgm)! - Icon fix

- Updated dependencies [[`4cc0ad3b`](https://github.com/marigold-ui/marigold/commit/4cc0ad3b85b993e01b4d85b6f30b1a81cdee2351), [`539d4198`](https://github.com/marigold-ui/marigold/commit/539d41987118db125ee37a4a83231335ea15830a), [`e053b7b9`](https://github.com/marigold-ui/marigold/commit/e053b7b903f02c56cf10e6b9aecbedd29399895d)]:
  - @marigold/system@0.6.0

## 0.4.2

### Patch Changes

- Updated dependencies [[`a178eafe`](https://github.com/marigold-ui/marigold/commit/a178eafe8c8380ee23b4587d953ee52b231414ff)]:
  - @marigold/system@0.5.1

## 0.4.1

### Patch Changes

- Updated dependencies [[`5936de75`](https://github.com/marigold-ui/marigold/commit/5936de75e5a0134584438117c53c5edfe15c6c5d)]:
  - @marigold/system@0.5.0

## 0.4.0

### Minor Changes

- [`f9526234`](https://github.com/marigold-ui/marigold/commit/f9526234257a149b12c14191a524691470da3942) Thanks [@sebald](https://github.com/sebald)! - chore: Use `tsup` to build packages

* [`f9526234`](https://github.com/marigold-ui/marigold/commit/f9526234257a149b12c14191a524691470da3942) Thanks [@sebald](https://github.com/sebald)! - Improved size in node_modules

### Patch Changes

- Updated dependencies [[`f9526234`](https://github.com/marigold-ui/marigold/commit/f9526234257a149b12c14191a524691470da3942), [`f9526234`](https://github.com/marigold-ui/marigold/commit/f9526234257a149b12c14191a524691470da3942)]:
  - @marigold/system@0.4.0

## 0.3.1

### Patch Changes

- [#1676](https://github.com/marigold-ui/marigold/pull/1676) [`379041bc`](https://github.com/marigold-ui/marigold/commit/379041bc7d4502bca98029a95afe43ce693222cd) Thanks [@ti10le](https://github.com/ti10le)! - remove the last mdx stories

- Updated dependencies [[`379041bc`](https://github.com/marigold-ui/marigold/commit/379041bc7d4502bca98029a95afe43ce693222cd)]:
  - @marigold/system@0.3.1

## 0.3.0

### Patch Changes

- [#1579](https://github.com/marigold-ui/marigold/pull/1579) [`e13e3cc1`](https://github.com/marigold-ui/marigold/commit/e13e3cc1fc66b261209973b1fc90eb48117076e9) Thanks [@ti10le](https://github.com/ti10le)! - feat: remove Heading from marigold

* [#1501](https://github.com/marigold-ui/marigold/pull/1501) [`1c1f8648`](https://github.com/marigold-ui/marigold/commit/1c1f864820a060214406ef711f4ed873746c16c4) Thanks [@ti10le](https://github.com/ti10le)! - feat(storybook): remove use styles stories

- [#1506](https://github.com/marigold-ui/marigold/pull/1506) [`7b2a0374`](https://github.com/marigold-ui/marigold/commit/7b2a0374b2ca4546a7e616d99313028da3ef412e) Thanks [@ti10le](https://github.com/ti10le)! - infra(packages): add icons package as dependency to component package

* [#1589](https://github.com/marigold-ui/marigold/pull/1589) [`8cbcb91a`](https://github.com/marigold-ui/marigold/commit/8cbcb91a7b63ce8f10ee79ed76121e5022cbe07b) Thanks [@sebald](https://github.com/sebald)! - feat: normalize `<SVG>` and move to system package

  BREAKING: `<SVG>` moved from `@marigold/icons` to `@marigold/system`

- [#1550](https://github.com/marigold-ui/marigold/pull/1550) [`846eb640`](https://github.com/marigold-ui/marigold/commit/846eb640ad035c7f3410b4a8a451f8de56e62339) Thanks [@sebald](https://github.com/sebald)! - feat: Merge `<Box>` and `<Element>`

* [#1450](https://github.com/marigold-ui/marigold/pull/1450) [`46aede50`](https://github.com/marigold-ui/marigold/commit/46aede50c43e2dce0cacdc8f4c7da55fa18962b9) Thanks [@ti10le](https://github.com/ti10le)! - feature: use Element in SVG + replace useStyles

* Updated dependencies [[`c030aa85`](https://github.com/marigold-ui/marigold/commit/c030aa85156356c294bafe9831024f6b6f2ce4db), [`8eda245f`](https://github.com/marigold-ui/marigold/commit/8eda245f01a918fcdaa9f0ac211889ed869aa375), [`5a04de11`](https://github.com/marigold-ui/marigold/commit/5a04de110637d004f5824679697ee4d6a90eaf34), [`c1da52c0`](https://github.com/marigold-ui/marigold/commit/c1da52c0f035b141608fd606e6ba3bc2b5482dc1), [`1448ddca`](https://github.com/marigold-ui/marigold/commit/1448ddcaa0f647f48b018fa74a8686af30eccc53), [`5107b943`](https://github.com/marigold-ui/marigold/commit/5107b943cb3085eb3137d84e79966acad6173a26), [`cd3a0d3e`](https://github.com/marigold-ui/marigold/commit/cd3a0d3edb3f2ddc1f561e8007e1c20000f7855a), [`ebd6e26f`](https://github.com/marigold-ui/marigold/commit/ebd6e26f71f675b98b663bc45c6a2d5badddcd47), [`6e485f5a`](https://github.com/marigold-ui/marigold/commit/6e485f5a8800094fe54c075a2b21f8abe726b3cd), [`80a2abe5`](https://github.com/marigold-ui/marigold/commit/80a2abe5804ba2c5a48cc6b05211245c37baf266), [`e13e3cc1`](https://github.com/marigold-ui/marigold/commit/e13e3cc1fc66b261209973b1fc90eb48117076e9), [`1829cf17`](https://github.com/marigold-ui/marigold/commit/1829cf17e16c574e5577b3e1709c34dc7ed4faaf), [`1c1f8648`](https://github.com/marigold-ui/marigold/commit/1c1f864820a060214406ef711f4ed873746c16c4), [`51af6693`](https://github.com/marigold-ui/marigold/commit/51af669330fd52e4e31fe5ad71d2b202ab8d2231), [`a00b7eb9`](https://github.com/marigold-ui/marigold/commit/a00b7eb971131634414d3912d059fb505bb7a370), [`ec5baf85`](https://github.com/marigold-ui/marigold/commit/ec5baf85a9a0f82a4fca5bbd1e1680316c186593), [`0bb8f19e`](https://github.com/marigold-ui/marigold/commit/0bb8f19ebdec0e2f9dc3f6164f4373cac5c10880), [`c4ae5c5c`](https://github.com/marigold-ui/marigold/commit/c4ae5c5ca442f93034ff8f4c70adc295547951d4), [`a1ef2108`](https://github.com/marigold-ui/marigold/commit/a1ef2108dd6c8e6838b517dd58c82d38e71dae2b), [`2f7b936f`](https://github.com/marigold-ui/marigold/commit/2f7b936f5b07eade00a51cb138c3c492f1e08c9d), [`846eb640`](https://github.com/marigold-ui/marigold/commit/846eb640ad035c7f3410b4a8a451f8de56e62339), [`5d63cd9c`](https://github.com/marigold-ui/marigold/commit/5d63cd9c14578787083c82c85d93bbd2ff0efac6)]:
  - @marigold/system@0.3.0
