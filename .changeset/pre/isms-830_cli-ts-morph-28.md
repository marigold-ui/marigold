---
'@marigold/cli': patch
---

chore(ISMS-830): update `ts-morph` to 28

`marigold validate` now pulls in a `minimatch` without the known denial-of-service advisories (GHSA-g3hv-75wg-m249 and the `brace-expansion` advisories that come with it). No change to the CLI's behaviour or output.
