---
'@marigold/components': minor
'@marigold/docs': patch
---

feat(DST-1669): `<AppShell routeKey>` moves focus to the new page on route change

`<AppShell>` accepts an optional `routeKey`, usually the current pathname. When it changes, focus moves to the new page's `<h1>`, or to its `<main>` landmark on a page without a `<Title>`, so screen-reader and keyboard users notice the new screen. The initial load never moves focus. Set it once in the root layout. It works whether one `<Page>` stays mounted across routes or every route renders its own `<Page>`, which `usePageFocus` cannot handle, and a `<Page>` that appears after a loading state still receives focus. `usePageFocus` is unchanged and remains the option for a `<Page>` used without an `<AppShell>`. Use one or the other, not both.
