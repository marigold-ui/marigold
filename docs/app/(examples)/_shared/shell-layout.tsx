'use client';

import { CONSENT_BANNER_ENABLED, openConsentSettings } from '@/lib/consent';
import { BookOpen, LifeBuoy, Scale } from 'lucide-react';
import type { PropsWithChildren, ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  AppShell,
  Badge,
  Breadcrumbs,
  Inline,
  LinkButton,
  RouterProvider,
  Sidebar,
  Stack,
  Text,
  TopNavigation,
} from '@marigold/components';
import { Logo } from '@/ui/Logo';
import { AppPalette } from './app-palette';
import { currentUser } from './demo-data';
import type { NavNode, RailTile, ShellConfig } from './shell-types';
import { UserMenu } from './user-menu';
import { WorkspaceProvider, useWorkspace } from './workspace';

type LeafItem = Extract<NavNode, { kind: 'Item'; slug: string }>;
type Ancestor = { label: string; slug?: string };

// First reachable leaf of a branch — the target an ancestor crumb links to,
// so every crumb in the trail is a real place (no dead `#` links).
const firstLeafSlug = (item: NavNode): string | undefined => {
  if (item.kind !== 'Item') return undefined;
  if (!item.children) return item.slug;
  for (const child of item.children) {
    const slug = firstLeafSlug(child);
    if (slug !== undefined) return slug;
  }
  return undefined;
};

const findLeaf = (
  items: NavNode[],
  predicate: (leaf: LeafItem) => boolean,
  ancestors: Ancestor[] = []
): { leaf: LeafItem; ancestors: Ancestor[] } | null => {
  for (const item of items) {
    if (item.kind !== 'Item') continue;
    if (item.children) {
      const found = findLeaf(item.children, predicate, [
        ...ancestors,
        { label: item.label, slug: firstLeafSlug(item) },
      ]);
      if (found) return found;
    } else if (predicate(item)) {
      return { leaf: item, ancestors };
    }
  }
  return null;
};

// The tile's landing page: a link tile is its own destination; a section tile
// lands on its first leaf (mirroring how `Sidebar.RailItem` resolves its href).
const tileLanding = (tile: RailTile, base: string): string => {
  if (tile.kind === 'link') return `${base}/${tile.slug}`;
  for (const item of tile.items) {
    const slug = firstLeafSlug(item);
    if (slug !== undefined) return slug ? `${base}/${slug}` : base;
  }
  return base;
};

// Match the slug against the tiles' destinations, falling back to progressively
// shorter path prefixes. A drill-in like `users/headliner` has no leaf of its own,
// so it resolves to the parent `users` leaf and returns the leftover segments as
// `trailing` — the parent stays highlighted and the trailing segments become
// extra crumbs.
const findActive = (tiles: RailTile[], slug: string) => {
  const segments = slug.split('/');
  for (let end = segments.length; end >= 1; end--) {
    const candidate = segments.slice(0, end).join('/');
    for (const tile of tiles) {
      if (tile.kind === 'link') {
        if (tile.slug === candidate) {
          return {
            tile,
            leaf: undefined,
            ancestors: [] as Ancestor[],
            trailing: segments.slice(end),
          };
        }
        continue;
      }
      const found = findLeaf(tile.items, leaf => leaf.slug === candidate);
      if (found) {
        return { tile, ...found, trailing: segments.slice(end) };
      }
    }
  }
  return {
    tile: tiles[0],
    leaf: undefined,
    ancestors: [] as Ancestor[],
    trailing: [] as string[],
  };
};

const renderNav = (items: NavNode[], base: string): ReactNode[] =>
  items.map((item, i) => {
    if (item.kind === 'Separator') {
      // Separators have no identity — index key is fine.
      // eslint-disable-next-line @eslint-react/no-array-index-key
      return <Sidebar.Separator key={`sep-${i}`} />;
    }
    if (item.kind === 'GroupLabel') {
      return (
        <Sidebar.GroupLabel key={`label-${item.label}`}>
          {item.label}
        </Sidebar.GroupLabel>
      );
    }
    if (item.children) {
      return (
        <Sidebar.Item key={`branch-${item.label}`} textValue={item.label}>
          {item.label}
          {renderNav(item.children, base)}
        </Sidebar.Item>
      );
    }
    const href = item.slug ? `${base}/${item.slug}` : base;
    return (
      <Sidebar.Item key={href} href={href}>
        {item.label}
      </Sidebar.Item>
    );
  });

const UserSection = () => {
  const { organizer } = useWorkspace();
  return (
    <Inline space="related" alignY="center" noWrap>
      <Stack>
        <Inline space="tight" alignY="center" noWrap>
          <Text size="sm" weight="bold">
            {currentUser.name}
          </Text>
          <Badge variant="master">Master</Badge>
        </Inline>
        {/* The organizer people work in. The command palette switches it. */}
        <Text size="xs" variant="muted">
          {organizer.name}
        </Text>
      </Stack>
      <UserMenu />
    </Inline>
  );
};

export const ShellLayout = ({
  config,
  children,
}: PropsWithChildren<{ config: ShellConfig }>) => {
  const pathname = usePathname();
  const router = useRouter();

  const slug = pathname.replace(config.base, '').replace(/^\//, '');
  const { tile, leaf, ancestors, trailing } = findActive(config.tiles, slug);
  const leafHref = leaf?.slug ? `${config.base}/${leaf.slug}` : config.base;
  // The pattern the page demonstrates: a link tile carries its own docs
  // reference, a section tile takes it from the active leaf.
  const pattern = tile.kind === 'link' ? tile : leaf;
  const docsHref = pattern?.docsHref ?? '/';

  const trail = (
    <Breadcrumbs>
      {/* The active tile leads the trail so the location stays
          readable when the rail is collapsed to icons. On the
          landing page it can share its href with the leaf crumb,
          so crumbs are keyed by role, not href. */}
      <Breadcrumbs.Item
        key={`tile-${tile.id}`}
        href={tileLanding(tile, config.base)}
      >
        {tile.label}
      </Breadcrumbs.Item>
      {ancestors
        // Every ancestor crumb links to its first real page; a
        // branch without one has nowhere to go and drops out.
        .filter(ancestor => ancestor.slug)
        .map(ancestor => (
          <Breadcrumbs.Item
            key={`ancestor-${ancestor.label}`}
            href={`${config.base}/${ancestor.slug}`}
          >
            {ancestor.label}
          </Breadcrumbs.Item>
        ))}
      {leaf && (
        // On a drill-in the leaf becomes a real link back to the list.
        <Breadcrumbs.Item key="leaf" href={leafHref}>
          {leaf.label}
        </Breadcrumbs.Item>
      )}
      {trailing.map((segment, index) => (
        <Breadcrumbs.Item
          key={`trailing-${segment}`}
          // The last trailing segment is the page we are on.
          href={index === trailing.length - 1 ? pathname : '#'}
        >
          {config.resolveLabel?.(segment, leaf?.slug) ?? segment}
        </Breadcrumbs.Item>
      ))}
    </Breadcrumbs>
  );

  return (
    <RouterProvider navigate={href => router.push(href)}>
      <WorkspaceProvider>
        <Sidebar.Provider defaultOpen>
          <AppShell>
            <Sidebar>
              <Sidebar.Rail current={pathname}>
                {/* Brand for the mobile drawer — on desktop it lives in the top bar. */}
                <Sidebar.Header>
                  <Inline space="related" alignY="center" noWrap>
                    <Logo className="size-8 shrink-0" />
                    <Text weight="bold" fontSize="lg">
                      Examples
                    </Text>
                  </Inline>
                </Sidebar.Header>
                {config.tiles.map(item =>
                  item.kind === 'link' ? (
                    <Sidebar.RailItem
                      key={item.id}
                      id={item.id}
                      icon={item.icon}
                      href={`${config.base}/${item.slug}`}
                    >
                      {item.label}
                    </Sidebar.RailItem>
                  ) : (
                    <Sidebar.RailItem
                      key={item.id}
                      id={item.id}
                      icon={item.icon}
                    >
                      {item.label}
                      <Sidebar.Nav aria-label={item.label}>
                        {renderNav(item.items, config.base)}
                      </Sidebar.Nav>
                    </Sidebar.RailItem>
                  )
                )}
                <Sidebar.Footer>
                  {/* Pinned tiles: the docs backlink follows the active demo. */}
                  <Sidebar.RailItem
                    id="docs"
                    icon={<BookOpen />}
                    href={docsHref}
                  >
                    Docs
                  </Sidebar.RailItem>
                  <Sidebar.RailItem
                    id="help"
                    icon={<LifeBuoy />}
                    href="/getting-started/get-in-touch"
                  >
                    Help
                  </Sidebar.RailItem>
                  {/* The examples are public pages, so they need the legal links
                      the docs footer carries elsewhere. Cookie settings exist
                      only where the consent banner runs. */}
                  <Sidebar.RailItem id="legal" icon={<Scale />}>
                    Legal
                    <Sidebar.Nav aria-label="Legal">
                      <Sidebar.Item href="/impressum">Impressum</Sidebar.Item>
                      <Sidebar.Item href="/datenschutz">
                        Datenschutz
                      </Sidebar.Item>
                      {CONSENT_BANNER_ENABLED && (
                        <Sidebar.Item onPress={openConsentSettings}>
                          Cookie settings
                        </Sidebar.Item>
                      )}
                    </Sidebar.Nav>
                  </Sidebar.RailItem>
                </Sidebar.Footer>
              </Sidebar.Rail>
            </Sidebar>
            <TopNavigation>
              <TopNavigation.Start>
                {/* The bar spans the full width; the brand holds the fixed
                  top-left spot and never moves when the panel collapses. */}
                {/* Keeps the first row at bar height when the trail wraps below. */}
                <div className="min-h-topbar flex items-center">
                  <Inline space="related" alignY="center" noWrap>
                    <Logo className="size-8 shrink-0" />
                    <Inline hideBelow="sm">
                      <Text weight="bold" fontSize="lg">
                        Examples
                      </Text>
                    </Inline>
                  </Inline>
                </div>
                <Sidebar.Toggle variant="rail" />
                {/* No room for the trail beside the user section below `sm`.
                    A raw class, not `hideBelow`: this wrapper also needs
                    `w-full min-w-0` to let the trail shrink, which no layout
                    component sets, and an empty outer wrapper would keep the
                    Start zone's gap on phones. */}
                <div className="w-full min-w-0 max-sm:hidden">{trail}</div>
              </TopNavigation.Start>
              <TopNavigation.Middle alignX="center">
                <AppPalette config={config} docsHref={docsHref} />
              </TopNavigation.Middle>
              <TopNavigation.End>
                {pattern?.docsHref && pattern.docsLabel && (
                  <>
                    {/* Below `xl` the trail and the user section fill the bar, and
                        the full label would overlap a long trail such as a
                        user's name, so the link shrinks to its icon there. CSS,
                        not `useSmallScreen()`, so phones get no flash of the
                        wrong one before hydration. */}
                    <div className="flex items-center max-xl:hidden">
                      <LinkButton
                        variant="ghost"
                        size="small"
                        href={pattern.docsHref}
                      >
                        <BookOpen />
                        {pattern.docsLabel}
                      </LinkButton>
                    </div>
                    <div className="flex items-center xl:hidden">
                      <LinkButton
                        variant="ghost"
                        size="icon"
                        href={pattern.docsHref}
                        aria-label={pattern.docsLabel}
                      >
                        <BookOpen />
                      </LinkButton>
                    </div>
                  </>
                )}
                <UserSection />
              </TopNavigation.End>
              {/* Relies on TopNavigation's single-row grid: `col-span-full`
                auto-places this into an implicit second row. A raw class, not
                `hideAbove`: the element that spans the row must be the one
                hidden, or the empty row adds the grid's row gap on desktop. */}
              <div className="col-span-full min-w-0 pb-2 sm:hidden">
                {trail}
              </div>
            </TopNavigation>
            {children}
          </AppShell>
        </Sidebar.Provider>
      </WorkspaceProvider>
    </RouterProvider>
  );
};
