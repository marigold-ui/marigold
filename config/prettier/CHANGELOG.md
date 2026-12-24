# @marigold/prettier-config

## 0.3.3

### Patch Changes

- a55b474: fix: stop sorting imports in Markdown and MDX code blocks

  Imports in code blocks of `.md` and `.mdx` files are no longer sorted. Since `@trivago/prettier-plugin-sort-imports` 6.1, sorting also reaches blocks that import the same name twice, such as Before/After examples, and moves the "After" import up into the "Before" part. Imports in JavaScript and TypeScript files are sorted as before.

## 0.3.2

### Patch Changes

- 81f1c9d: fix broken release

## 0.3.1

### Patch Changes

- [#2896](https://github.com/marigold-ui/marigold/pull/2896) [`1edd2dff9`](https://github.com/marigold-ui/marigold/commit/1edd2dff93ab8424b422cb1d198292c13fa1affb) Thanks [@sebald](https://github.com/sebald)! - feat: explicitly set tabWidth so it is not overriden by editorconfigs

## 0.3.0

### Minor Changes

- [`f9526234`](https://github.com/marigold-ui/marigold/commit/f9526234257a149b12c14191a524691470da3942) Thanks [@sebald](https://github.com/sebald)! - Improved size in node_modules
