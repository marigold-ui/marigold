---
id: ADR-0013
status: accepted # accepted | superseded-by ADR-NNNN
date: 2026-12-21
applies_to:
  - 'packages/components/src/AppShell/**'
  - 'packages/components/src/Page/**'
  - 'packages/components/src/Sidebar/**'
  - 'packages/components/src/TopNavigation/**'
---

# 0013. Name the frame `AppShell`, keep "chrome" for the role, and let the frame hold only the state that needs it

## Context

This record supersedes [ADR-0002](0002-app-chrome-vs-frame.md). It keeps that record's naming decisions as they were and widens one sentence of it. [ADR-0002](0002-app-chrome-vs-frame.md) said `AppShell` "owns named grid areas and the sidebar provider, and nothing else". Two features have since needed more than that, and neither could live in a child.

**The skip-link (DST-1491).** WCAG 2.4.1 asks for a way to bypass the sidebar and the top navigation. The link has to be the first focusable element on every screen and point at whichever `<main>` is current. Only the frame comes before the navigation on every screen, so the link lives in `<AppShell>`, together with the id and the ref of the `<main>` it targets. `<Page>` reads both through `AppShellContext`.

**Focus on route change (DST-1669).** After a client-side navigation, focus should move to the new page's heading. Something has to tell a navigation from a first render, so it has to remember the previous route across navigations. When every route renders its own `<Page>`, that `<Page>` remounts on each navigation and forgets the previous route. Every route then reads as a first render and focus never moves. The `usePageFocus` hook has the same limit, because it remembers per mount. `<AppShell>` sits in the root layout and is the one Marigold component that stays mounted across routes. It takes the current route as `routeKey`, records that a navigation happened and passes that on through context. `<Page>` moves the focus.

Review of DST-1669 (#6331) pointed out that both features read around the old wording. The reasons for them are reasons to change the record, not to keep citing it against code that follows them.

**The naming part is unchanged.** Two words were in play for the thing that wraps an application: frame and chrome. The code settled them in different directions. "Frame" names the outer container. `AppShell`'s doc comment calls it "the CSS Grid frame for an application", and `MIGRATION-v18.md` calls `<AppShell>` "the outer frame of an application". "Chrome" names a role. The codebase uses it for the non-content furniture around something at every scale (a dialog's header padding, a page's header, an application's navigation) and never for a component. v18 replaced `<AppLayout>` with `<AppShell>` and removed its pass-through parts (`AppLayout.Sidebar`, `.Header`, `.Main`) in favour of `<Sidebar>`, `<TopNavigation>` and `<Page>` sitting directly inside, each owning its grid area.

> **Partly reconstructed.** The naming discussion happened outside the repo. [ADR-0002](0002-app-chrome-vs-frame.md) rebuilt it from `MIGRATION-v18.md`, the v18 release notes and the code, and that part is carried over here. The reasons for the skip-link and the route signal are recorded in DST-1491 (#5927) and DST-1669 (#6331).

## Decision

**`AppShell` is the frame.** One per application. It owns:

- the named grid areas,
- the sidebar provider,
- state that only a component mounted on every screen and across routes can hold. Today that is the skip-link with the id and ref of the `<main>` it targets, and the route signal from `routeKey`.

**The frame records, the children act.** State of the third kind reaches children through `AppShellContext`. The behaviour that uses it stays in the child. `<Page>` decides where focus goes, finds the heading and falls back to the landmark. The frame only knows that a navigation happened.

**The test for anything new.** Could a child that renders on every screen do it just as well? Then it belongs in that child. It may go in `AppShell` only if it must survive a route change, or must exist once per application whatever screen is shown. Header behaviour, scroll handling and page spacing fail this test and stay in children.

**"Chrome" stays a role, never a component name.** Use it in prose and comments for the furniture around content. Do not name a component `*Chrome`. The word is relative to a content boundary, so as a name it would always be ambiguous.

**Do not name a container for its layout technique.** `AppShell` says what it is in the application. `AppLayout` said only that it lays things out, which every layout component does.

**Regions are children that claim an area, not compound parts of the frame.** `<Sidebar>`, `<TopNavigation>` and `<Page>` are separate components placed directly inside. Source order does not matter. See [ADR-0005](0005-css-layout-over-children-manipulation.md).

## Alternatives rejected

**Put `routeKey` on `<Page>`.** What DST-1669 first asked for. Rejected because it fails silently in the setup that needs it most. When every route renders its own `<Page>`, the page remounts and loses the previous key, so focus never moves and nothing tells the consumer.

**A separate wrapper or provider around the routes.** It would keep the frame free of state. Rejected because DST-1669 set out to remove the wrapper component consumers had to write for `usePageFocus`. Such a wrapper only works in the root layout, around the routes, which is where `<AppShell>` already sits. A second component in the same spot is one more piece every app has to wire up, and one more to forget.

**Keep the old wording and read around it.** Rejected because a record that the code contradicts gets cited against correct code in review, and the code gets cited against the record in the next feature request.

**Keep `AppLayout`.** The incumbent, and renaming cost every consumer a manual migration step. Rejected because the name did not set it apart from any other layout component (`Aside`, `Stack`, `Columns` all lay out), while the thing itself is singular and structural. "Shell" carries that and "Layout" does not.

**Keep the pass-through parts** (`AppLayout.Sidebar`, `.Header`, `.Main`). Discoverable, because the API told you what regions existed. Rejected because they implied the frame owned those regions when in fact each child owns its own grid area, so the parts were empty wrappers. Removing them made child order truly irrelevant.

**Call it `AppChrome`.** Rejected because chrome is relative to a content boundary, so the name would invite the confusion this record resolves. It would also be wrong on the merits. The frame contains the page area, which is content, not chrome.

**Leave both words undefined and let context decide.** Rejected because the two words were used for the same thing in adjacent sentences, which costs a reader time on every encounter. Both have entries in [CONTEXT.md](../CONTEXT.md).

## Consequences

**What this buys.**

- One word per concept. "Frame" points at a component you can open, "chrome" at a role you can recognise at any scale.
- The skip-link and focus on route change work with nothing more than `<AppShell>` in the root layout, whether an app keeps one `<Page>` across routes or renders one per route.
- The next request to add something to the frame meets a test, not just "nothing else".

**What it costs.**

- **The frame is no longer only structure.** It holds state, and telling "state only the frame can hold" from "behaviour that belongs in a child" takes judgement in review. The test in the Decision writes that judgement down, and it will be argued at the edges.
- **Children depend on the frame without requiring it.** `<Page>` reads `AppShellContext` and must still work without an `<AppShell>`. Every new piece of frame state adds one more such case to keep working.
- **Two ways to get route focus.** `routeKey` on `<AppShell>` and `usePageFocus` inside a `<Page>` do the same job for different setups. An app uses one of them, not both, and only the docs say so.
- **A rename that consumers paid for.** `AppLayout` → `AppShell` is a manual migration step, documented in `MIGRATION-v18.md` A3.1. The cost is spent, but it is the reason to get the next such name right the first time.
- **"Chrome" stays informal.** Nothing enforces the distinction and nothing can. It is a prose convention and will drift in comments before it drifts in code.
- **Requests to add header behaviour or scroll handling will still come.** They fail the test in the Decision, and this record is why.
- The naming reasoning is **reconstructed from artefacts, not transcribed from the decision**. If someone who was in that discussion contradicts it, they are right and this record should be superseded.
