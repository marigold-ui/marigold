---
'@marigold/cli': minor
---

feat(DST-2022): `marigold migrate v19` links the migration guide

The report of `marigold migrate v19` ends with a link to the v19 migration guide, which lists every change, what the codemod does with it and the steps it leaves to you. Before, the report showed only what the codemod changed and warned about, so the manual steps were easy to miss.

While v19 is in prerelease, the link points to the guide's source on GitHub, because the docs site serves the guide only from 19.0.0 on.
