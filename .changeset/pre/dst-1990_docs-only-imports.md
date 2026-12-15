---
'@marigold/docs': patch
---

docs(DST-1990): comment out docs-only imports in the Markdown pages for agents

Code examples in the `.md` pages imported sample data and helpers from the docs site (`@/lib/data/venues`, `@/ui/Rectangle`), which do not resolve in an app. They are now commented out as `// docs only: …`, so the names stay readable.
