---
'@marigold/prettier-config': patch
---

fix: stop sorting imports in Markdown and MDX code blocks

Imports in code blocks of `.md` and `.mdx` files are no longer sorted. Since `@trivago/prettier-plugin-sort-imports` 6.1, sorting also reaches blocks that import the same name twice, such as Before/After examples, and moves the "After" import up into the "Before" part. Imports in JavaScript and TypeScript files are sorted as before.
