---
'@marigold/docs': patch
---

docs(DST-1971): recommend TanStack Query on the Async Data Loading page

The Async Data Loading pattern now gives the same advice as the Fetching and Mutations guide: TanStack Query for server data, with `useAsyncList` as the lighter option for a list that only one component reads and that needs no caching or refetching. The TanStack Query demo now leads the page. It keeps the previous options on screen while the next ones load, and it shows an error message when a request fails instead of an empty list.

The Autocomplete, ComboBox, Table, useAsyncList and Recommended Libraries pages now point to the same advice, and the docs call the library TanStack Query throughout. Both demos on the Async Data Loading page search the same venues.

[DST-1971](https://reservix.atlassian.net/browse/DST-1971)
