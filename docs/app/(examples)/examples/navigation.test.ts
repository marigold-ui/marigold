import { describe, expect, it } from 'vitest';
import type { NavNode } from '../_shared';
import { config, examplePages } from './navigation';

describe('examplePages', () => {
  it('surfaces exactly the standalone demos', () => {
    // The full contract of the docs cmdk search: one entry per standalone
    // demo. A future nav edit that drops or duplicates a demo should break here.
    expect(examplePages()).toEqual([
      { name: 'App Shell', url: '/examples' },
      { name: 'Filter', url: '/examples/filter' },
      { name: 'Bulk Actions', url: '/examples/bulk-actions' },
      { name: 'Pick', url: '/examples/pick' },
      { name: 'Event Form', url: '/examples/event-form' },
      { name: 'Settings Form', url: '/examples/settings-form' },
      { name: 'Auto-Save Settings', url: '/examples/auto-save-settings' },
      { name: 'Inventory', url: '/examples/inventory' },
    ]);
  });

  it('collapses a self-contained app to a single entry at its landing', () => {
    // "App Shell" has an empty-slug index child, so it collapses to one entry
    // pointing at the base — its internal screens are not standalone examples.
    const appShell = examplePages().filter(page => page.name === 'App Shell');
    expect(appShell).toEqual([{ name: 'App Shell', url: config.base }]);
  });

  it('does not surface the internal screens of a self-contained app', () => {
    const names = examplePages().map(page => page.name);
    // App Shell internal navigation (Analytics, Users, Teams, Billing, …).
    expect(names).not.toContain('Users');
    expect(names).not.toContain('Teams');
    expect(names).not.toContain('Billing');
    expect(names).not.toContain('Analytics');
    expect(names).not.toContain('Events');
    expect(names).not.toContain('Venues');
    expect(names).not.toContain('General');
    expect(names).not.toContain('Security');
  });

  it('recurses into a plain grouping section and surfaces each child', () => {
    // "Forms" has no index leaf, so it is a grouping — each child is its own
    // demo rather than being collapsed away.
    const names = examplePages().map(page => page.name);
    expect(names).not.toContain('Forms');
    expect(names).toContain('Event Form');
    expect(names).toContain('Settings Form');
    expect(names).toContain('Auto-Save Settings');
  });

  it('skips non-route nodes (GroupLabel, Separator)', () => {
    const names = examplePages().map(page => page.name);
    // "Settings" is a GroupLabel inside App Shell, not a route.
    expect(names).not.toContain('Settings');
  });
});

describe('config', () => {
  it('gives every page except Inventory a pattern to link to', () => {
    // The top bar links the pattern from `docsHref` and `docsLabel`.
    type Page = { label: string; docsHref?: string; docsLabel?: string };
    const leaves = (items: NavNode[]): Page[] =>
      items.flatMap(item => {
        if (item.kind !== 'Item') return [];
        return item.children ? leaves(item.children) : [item];
      });
    const pages = config.tiles.flatMap((tile): Page[] =>
      tile.kind === 'link' ? [tile] : leaves(tile.items)
    );

    for (const page of pages.filter(page => page.label !== 'Inventory')) {
      expect(page).toMatchObject({
        docsHref: expect.stringMatching(/^\/patterns\//),
        docsLabel: expect.any(String),
      });
    }
  });
});

describe('resolveLabel', () => {
  it('names a drill-in segment by the page it drills in from', () => {
    expect(config.resolveLabel?.('headliner', 'users')).toBe(
      "Chip 'Headliner' Patterson"
    );
    expect(config.resolveLabel?.('1', 'events')).toBe('Jazz Night');
  });

  it('leaves a segment under any other page unresolved', () => {
    expect(config.resolveLabel?.('1', 'users')).toBeUndefined();
    expect(config.resolveLabel?.('headliner', undefined)).toBeUndefined();
  });
});
