import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from 'react-aria-components/I18nProvider';
import { vi } from 'vitest';
import { theme } from '@marigold/theme-rui';
import { MarigoldProvider } from '../Provider/MarigoldProvider';
import { RouterProvider } from '../RouterProvider/RouterProvider';
import { ensureOverlayContainer, mockMatchMedia } from '../test.utils';
import { Sidebar } from './Sidebar';
import { Rail, RailControlled } from './SidebarRail.stories';

const smallScreenQuery = `(width < ${theme.screens!.sm})`;

const user = userEvent.setup();

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true, advanceTimeDelta: 40 });
  window.matchMedia = mockMatchMedia([]);
  document.cookie = 'marigold:sidebar:state=;max-age=0';
});

afterEach(async () => {
  await vi.runAllTimersAsync();
  vi.useRealTimers();
  // eslint-disable-next-line testing-library/no-node-access
  document.getElementById('storybook-root')?.remove();
  document.body.removeAttribute('aria-hidden');
  document.body.removeAttribute('style');
  document.documentElement.removeAttribute('style');
});

describe('Sidebar.Rail — desktop', () => {
  test('renders the rail landmark and the active section panel', () => {
    render(<Rail.Component />);

    const rail = screen.getByRole('navigation', { name: 'Hauptnavigation' });
    expect(rail).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', { name: 'Tickets' })
    ).toBeInTheDocument();
    // A section rail item is the ancestor of the current page → aria-current="true".
    // Scope to the rail landmark: the breadcrumb mirrors section names as links.
    expect(within(rail).getByRole('link', { name: 'Tickets' })).toHaveAttribute(
      'aria-current',
      'true'
    );
  });

  test('a direct-link rail item shows no panel', async () => {
    render(<Rail.Component />);

    await user.click(screen.getByRole('link', { name: 'Berichte' }));

    expect(
      screen.queryByRole('navigation', { name: 'Tickets' })
    ).not.toBeInTheDocument();
  });

  test('the toggle stays live on a direct-link page — collapse narrows the rail to icons', async () => {
    render(<Rail.Component />);
    const toggle = screen.getByRole('button', {
      name: 'Navigation umschalten',
    });
    await user.click(screen.getByRole('link', { name: 'Berichte' }));

    await user.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.keyboard('{Meta>}b{/Meta}');

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });

  test('a direct-link rail item announces `page` once it is current', async () => {
    render(<Rail.Component />);
    const berichte = screen.getByRole('link', { name: 'Berichte' });
    expect(berichte).not.toHaveAttribute('aria-current');

    await user.click(berichte);

    // The direct link IS the page, so it announces `page` (not the section
    // ancestor's `true`), and the former ancestor drops its marker.
    await waitFor(() =>
      expect(berichte).toHaveAttribute('aria-current', 'page')
    );
    expect(screen.getByRole('link', { name: 'Tickets' })).not.toHaveAttribute(
      'aria-current'
    );
  });

  test('rail links are plain tabbable — no roving tabindex', () => {
    render(<Rail.Component />);

    // The rail is deliberately a flat list of always-tabbable links (unlike
    // the panel's roving tree): every tile is reachable with Tab alone.
    const rail = screen.getByRole('navigation', { name: 'Hauptnavigation' });
    const links = within(rail).getAllByRole('link');
    expect(links.length).toBeGreaterThan(5);
    for (const link of links) {
      expect(link).not.toHaveAttribute('tabindex', '-1');
    }
  });

  test('footer rail items render pinned in the rail landmark', () => {
    render(<Rail.Component />);

    const rail = screen.getByRole('navigation', { name: 'Hauptnavigation' });
    for (const name of ['Hilfe-Center', 'Profil']) {
      const link = within(rail).getByRole('link', { name });
      expect(link).toBeVisible();
      expect(link).not.toHaveAttribute('tabindex', '-1');
    }
  });

  test('collapsing persists to the sidebar cookie', async () => {
    render(<Rail.Component />);

    await user.click(
      screen.getByRole('button', { name: 'Navigation umschalten' })
    );

    expect(document.cookie).toContain('marigold:sidebar:state=collapsed');
  });
});

describe('Sidebar.Rail — Ctrl+B keyboard shortcut (non-meta, ctrlKey)', () => {
  test('Ctrl+B toggles the rail collapse', async () => {
    render(<Rail.Component />);
    const toggle = screen.getByRole('button', {
      name: 'Navigation umschalten',
    });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{Control>}b{/Control}');

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('Sidebar.Rail — arrow-key navigation', () => {
  test('arrow keys move between tiles on top of flat tabbing', async () => {
    render(<Rail.Component />);
    const rail = screen.getByRole('navigation', { name: 'Hauptnavigation' });
    await user.tab();
    await user.tab();
    const uebersicht = within(rail).getByRole('link', { name: 'Übersicht' });
    expect(uebersicht).toHaveFocus();

    await user.keyboard('{ArrowDown}');

    expect(within(rail).getByRole('link', { name: 'Tickets' })).toHaveFocus();

    await user.keyboard('{ArrowUp}');

    expect(uebersicht).toHaveFocus();
  });

  test('End and Home jump across the whole rail, including the pinned footer', async () => {
    render(<Rail.Component />);
    await user.tab();
    await user.tab();

    await user.keyboard('{End}');

    expect(screen.getByRole('link', { name: 'Profil' })).toHaveFocus();

    await user.keyboard('{Home}');

    expect(screen.getByRole('link', { name: 'Übersicht' })).toHaveFocus();
  });
});

describe('Sidebar.Rail — panel heading levels', () => {
  test('group labels sit one level below the panel title', () => {
    render(<Rail.Component />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Tickets' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'Ansichten' })
    ).toBeInTheDocument();
  });

  test('a drilled-in level heads at 3 and its group labels at 4', () => {
    render(
      <MarigoldProvider theme={theme}>
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Rail current="/tickets/archiv/geloest">
              <Sidebar.RailItem icon={<span />} id="tickets">
                Tickets
                <Sidebar.Nav aria-label="Tickets">
                  <Sidebar.Item id="archiv" textValue="Archiv">
                    Archiv
                    <Sidebar.GroupLabel>Erledigt</Sidebar.GroupLabel>
                    <Sidebar.Item href="/tickets/archiv/geloest">
                      Gelöst
                    </Sidebar.Item>
                  </Sidebar.Item>
                </Sidebar.Nav>
              </Sidebar.RailItem>
            </Sidebar.Rail>
          </Sidebar>
        </Sidebar.Provider>
      </MarigoldProvider>
    );

    expect(
      screen.getByRole('heading', { level: 2, name: 'Tickets' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'Archiv' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 4, name: 'Erledigt' })
    ).toBeInTheDocument();
  });
});

describe('Sidebar.Rail — panel focus management', () => {
  test('switching sections moves focus to the panel heading', async () => {
    render(<Rail.Component />);

    await user.click(screen.getByRole('link', { name: 'Kontakte' }));

    const heading = await screen.findByRole('heading', { name: 'Kontakte' });
    await waitFor(() => expect(heading).toHaveFocus());
  });

  test('re-clicking the active section navigates to its page and keeps the panel open', async () => {
    render(<Rail.Component />);
    const rail = screen.getByRole('navigation', { name: 'Hauptnavigation' });
    const panel = screen.getByRole('navigation', { name: 'Tickets' });
    const toggle = screen.getByRole('button', {
      name: 'Navigation umschalten',
    });

    // Go deeper than the section's landing page first.
    await user.click(within(panel).getByRole('link', { name: 'Alle Tickets' }));
    expect(
      within(panel).getByRole('link', { name: 'Alle Tickets' })
    ).toHaveAttribute('aria-current', 'page');

    await user.click(within(rail).getByRole('link', { name: 'Tickets' }));

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(
      within(panel).getByRole('link', { name: 'Meine Tickets' })
    ).toHaveAttribute('aria-current', 'page');
  });

  test('re-clicking the active section on a collapsed panel expands, focuses it and navigates', async () => {
    render(<Rail.Component />);
    const rail = screen.getByRole('navigation', { name: 'Hauptnavigation' });
    const panel = screen.getByRole('navigation', { name: 'Tickets' });
    const toggle = screen.getByRole('button', {
      name: 'Navigation umschalten',
    });

    await user.click(within(panel).getByRole('link', { name: 'Alle Tickets' }));
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(within(rail).getByRole('link', { name: 'Tickets' }));

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const heading = screen.getByRole('heading', { name: 'Tickets' });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(
      within(panel).getByRole('link', { name: 'Meine Tickets' })
    ).toHaveAttribute('aria-current', 'page');
  });

  test('re-clicking an active section without a linkable leaf does not navigate', async () => {
    const navigate = vi.fn();
    render(
      <RouterProvider navigate={navigate}>
        <MarigoldProvider theme={theme}>
          <Sidebar.Provider>
            <Sidebar>
              <Sidebar.Rail aria-label="Hauptnavigation">
                <Sidebar.RailItem id="werkzeuge" icon={<i />} active>
                  Werkzeuge
                  <Sidebar.Nav aria-label="Werkzeuge">
                    <Sidebar.Item onPress={() => {}}>Export</Sidebar.Item>
                  </Sidebar.Nav>
                </Sidebar.RailItem>
              </Sidebar.Rail>
            </Sidebar>
          </Sidebar.Provider>
        </MarigoldProvider>
      </RouterProvider>
    );
    const rail = screen.getByRole('navigation', { name: 'Hauptnavigation' });

    await user.click(within(rail).getByRole('button', { name: 'Werkzeuge' }));

    expect(navigate).not.toHaveBeenCalled();
    expect(
      screen.getByRole('navigation', { name: 'Werkzeuge' })
    ).toBeInTheDocument();
  });
});

describe('Sidebar.Rail — tooltips on the collapsed rail', () => {
  test('a collapsed rail tile shows its label as a tooltip on hover', async () => {
    render(<Rail.Component />);
    const toggle = screen.getByRole('button', {
      name: 'Navigation umschalten',
    });

    await user.click(toggle);

    // The tooltip surfaces after the trigger's warmup delay (1s).
    await user.hover(screen.getByRole('link', { name: 'Profil' }));
    await vi.advanceTimersByTimeAsync(1500);

    expect(
      await screen.findByRole('tooltip', { name: 'Profil' })
    ).toBeVisible();
  });

  test('an expanded rail tile shows no tooltip — the visible label is the hint', async () => {
    render(<Rail.Component />);

    // The first Tab lands on the AppShell skip-link, the second on the first
    // rail tile (the aside precedes the top bar).
    await user.tab();
    await user.tab();
    await vi.advanceTimersByTimeAsync(2000);

    expect(screen.getByRole('link', { name: 'Übersicht' })).toHaveFocus();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});

describe('Sidebar.Rail — controlled state', () => {
  test('an outer provider controls the collapse without touching the cookie', async () => {
    render(<RailControlled.Component />);
    const toggle = screen.getByRole('button', {
      name: 'Navigation umschalten',
    });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    await user.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    // Controlled mode leaves persistence to the owner — no cookie write.
    expect(document.cookie).not.toContain('marigold:sidebar:state=collapsed');

    await user.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });
});

describe('Sidebar.Rail — mobile', () => {
  const openDrawer = async () => {
    const toggle = screen.getByRole('button', {
      name: 'Navigation umschalten',
    });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    return toggle;
  };

  beforeEach(() => {
    window.matchMedia = mockMatchMedia([smallScreenQuery]);
    ensureOverlayContainer();
  });

  // Panels of every branch stay mounted (absolutely stacked, inert when not
  // active) — assert which level is showing via its `data-position`, same as
  // the single-column suite.
  const panelPosition = (element: HTMLElement) =>
    // eslint-disable-next-line testing-library/no-node-access
    element.closest('[data-position]');

  test('the drawer is the same single-column sheet as the plain sidebar', async () => {
    render(<Rail.Component />);

    await openDrawer();

    // One drill-down nav landmark — no rail column and no side-by-side
    // section nav (sections are drilled-in regions now).
    expect(
      await screen.findByRole('navigation', { name: 'Hauptnavigation' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', { name: 'Tickets' })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Navigation schließen' })
    ).toBeInTheDocument();
  });

  test('opens pre-drilled into the active section', async () => {
    render(<Rail.Component />);

    await openDrawer();

    // `current` matches a Tickets leaf, so the drawer opens at the section
    // level with the back row, not at the rail-level list. Scope to the
    // drawer: the top-bar breadcrumb mirrors leaf names as links.
    const drawer = await screen.findByRole('complementary', {
      name: 'Seitenleiste',
    });
    expect(
      within(drawer).getByRole('button', { name: 'Zurück zu Tickets' })
    ).toBeInTheDocument();
    expect(
      panelPosition(within(drawer).getByRole('link', { name: 'Meine Tickets' }))
    ).toHaveAttribute('data-position', 'active');
  });

  test('opening the drawer moves focus to the current item', async () => {
    render(<Rail.Component />);

    await openDrawer();

    // Scoped: the top-bar breadcrumb mirrors leaf names as links.
    const drawer = await screen.findByRole('complementary', {
      name: 'Seitenleiste',
    });
    await waitFor(() =>
      expect(
        within(drawer).getByRole('link', { current: 'page' })
      ).toHaveFocus()
    );
  });

  test('the drilled-in section name is a heading, and tapping it hits the back button', async () => {
    render(<Rail.Component />);
    await openDrawer();
    const drawer = await screen.findByRole('complementary', {
      name: 'Seitenleiste',
    });

    const heading = within(drawer).getByRole('heading', {
      level: 2,
      name: 'Tickets',
    });
    const backButton = within(drawer).getByRole('button', {
      name: 'Zurück zu Tickets',
    });
    expect(backButton).not.toContainElement(heading);
    await waitFor(() => {
      const { left, top, width, height } = heading.getBoundingClientRect();
      expect(
        document.elementFromPoint(left + width / 2, top + height / 2)
      ).toBe(backButton);
    });
  });

  test('back returns to the rail-level list and keeps the drawer open', async () => {
    render(<Rail.Component />);
    const toggle = await openDrawer();

    await user.click(
      await screen.findByRole('button', { name: 'Zurück zu Tickets' })
    );

    await waitFor(() =>
      expect(
        panelPosition(screen.getByRole('link', { name: 'Übersicht' }))
      ).toHaveAttribute('data-position', 'active')
    );
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });

  test('a section row drills in and keeps the drawer open', async () => {
    render(<Rail.Component />);
    const toggle = await openDrawer();
    const drawer = await screen.findByRole('complementary', {
      name: 'Seitenleiste',
    });
    await user.click(
      within(drawer).getByRole('button', { name: 'Zurück zu Tickets' })
    );

    await user.click(within(drawer).getByRole('link', { name: 'Kontakte' }));

    // Drilling in also navigates to the section's landing page (auto-derived
    // href), mirroring the desktop rail and the single-column branch rows.
    await waitFor(() =>
      expect(
        panelPosition(within(drawer).getByRole('link', { name: 'Personen' }))
      ).toHaveAttribute('data-position', 'active')
    );
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });

  test('a section leaf navigates and closes the drawer', async () => {
    render(<Rail.Component />);
    const toggle = await openDrawer();

    await user.click(
      await screen.findByRole('link', { name: 'Nicht zugewiesen' })
    );

    await waitFor(() =>
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
    );
  });

  test('a direct-link row navigates and closes the drawer', async () => {
    render(<Rail.Component />);
    const toggle = await openDrawer();
    await user.click(
      await screen.findByRole('button', { name: 'Zurück zu Tickets' })
    );

    await user.click(await screen.findByRole('link', { name: 'Berichte' }));

    await waitFor(() =>
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
    );
  });

  test('top-level rows keep their rail icon and mark the active section', async () => {
    render(<Rail.Component />);
    await openDrawer();
    const drawer = await screen.findByRole('complementary', {
      name: 'Seitenleiste',
    });
    await user.click(
      within(drawer).getByRole('button', { name: 'Zurück zu Tickets' })
    );

    const tickets = within(drawer).getByRole('link', { name: 'Tickets' });
    // eslint-disable-next-line testing-library/no-node-access
    expect(tickets.querySelector('[aria-hidden="true"] svg')).not.toBeNull();
    expect(tickets).toHaveAttribute('aria-current', 'true');
  });

  test('pinned footer rail items stay below the list at every level and close the drawer', async () => {
    render(<Rail.Component />);
    const toggle = await openDrawer();
    const nav = await screen.findByRole('navigation', {
      name: 'Hauptnavigation',
    });

    // Reachable while drilled into Tickets, without going back first, and
    // outside the scrolling drill-down nav, in a navigation landmark of its own.
    const help = await screen.findByRole('link', { name: 'Hilfe-Center' });
    expect(nav).not.toContainElement(help);
    expect(
      screen.getByRole('navigation', { name: 'Weitere Navigation' })
    ).toContainElement(help);

    await user.click(help);

    await waitFor(() =>
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
    );
  });

  test('a footer section keeps its drill-down in the drawer', async () => {
    render(
      <I18nProvider locale="de-DE">
        <RouterProvider navigate={() => {}}>
          <MarigoldProvider theme={theme}>
            <Sidebar.Provider>
              <Sidebar.Toggle />
              <Sidebar>
                <Sidebar.Rail current="/uebersicht">
                  <Sidebar.RailItem icon={<i />} href="/uebersicht">
                    Übersicht
                  </Sidebar.RailItem>
                  <Sidebar.Footer>
                    <Sidebar.RailItem id="hilfe" icon={<i />}>
                      Hilfe
                      <Sidebar.Nav aria-label="Hilfe">
                        <Sidebar.Item href="/hilfe/faq">FAQ</Sidebar.Item>
                      </Sidebar.Nav>
                    </Sidebar.RailItem>
                  </Sidebar.Footer>
                </Sidebar.Rail>
              </Sidebar>
            </Sidebar.Provider>
          </MarigoldProvider>
        </RouterProvider>
      </I18nProvider>
    );
    await openDrawer();
    const nav = await screen.findByRole('navigation', {
      name: 'Hauptnavigation',
    });

    const hilfe = within(nav).getByRole('link', { name: 'Hilfe' });
    await user.click(hilfe);

    await waitFor(() =>
      expect(
        panelPosition(within(nav).getByRole('link', { name: 'FAQ' }))
      ).toHaveAttribute('data-position', 'active')
    );
  });

  test('the close button and the backdrop dismiss the drawer', async () => {
    render(<Rail.Component />);
    const toggle = await openDrawer();

    await user.click(
      screen.getByRole('button', { name: 'Navigation schließen' })
    );
    await waitFor(() =>
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
    );

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    // Dismiss via react-aria's hidden dismiss button (simulates the backdrop
    // tap / Escape), same as the single-column drawer suite.
    const [dismiss] = screen.getAllByRole('button', { name: 'Schließen' });
    await user.click(dismiss);
    await waitFor(() =>
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
    );
  });
});

describe('modified clicks & keyboard activation', () => {
  /**
   * Observe (last in the bubble chain) whether anything upstream prevented the
   * browser's default new-tab open; then prevent it ourselves so jsdom does
   * not attempt a real navigation.
   */
  const observeNativeClick = () => {
    const result = { prevented: null as boolean | null };
    const observe = (e: MouseEvent) => {
      result.prevented = e.defaultPrevented;
      e.preventDefault();
    };
    document.addEventListener('click', observe);
    return {
      result,
      stop: () => document.removeEventListener('click', observe),
    };
  };

  test('ctrl+click on another section opens natively without swapping the panel', async () => {
    render(<Rail.Component />);
    const veranstaltungen = screen.getByRole('link', {
      name: 'Veranstaltungen',
    });
    const { result, stop } = observeNativeClick();

    await user.keyboard('{Control>}');
    await user.click(veranstaltungen);
    await user.keyboard('{/Control}');
    stop();

    // The browser owns the click; the Tickets panel is still the visible one.
    expect(result.prevented).toBe(false);
    expect(
      screen.getByRole('navigation', { name: 'Tickets' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', { name: 'Veranstaltungen' })
    ).not.toBeInTheDocument();
  });

  test('ctrl+click on the active section is not swallowed and does not toggle the panel', async () => {
    render(<Rail.Component />);
    const rail = screen.getByRole('navigation', { name: 'Hauptnavigation' });
    const tickets = within(rail).getByRole('link', { name: 'Tickets' });
    const toggle = screen.getByRole('button', {
      name: 'Navigation umschalten',
    });
    // Collapse first: on a collapsed panel a plain click would reopen it, so
    // only the modified-click guard keeps it closed.
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    const { result, stop } = observeNativeClick();

    await user.keyboard('{Control>}');
    await user.click(tickets);
    await user.keyboard('{/Control}');
    stop();

    // A browser-owned click must not touch the panel state.
    expect(result.prevented).toBe(false);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  test('an onPress-only rail item activates with Enter and Space', async () => {
    const handlePress = vi.fn();
    render(
      <MarigoldProvider theme={theme}>
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Rail current="/tickets">
              <Sidebar.RailItem id="tickets" icon={<i />} href="/tickets">
                Tickets
              </Sidebar.RailItem>
              <Sidebar.RailItem id="support" icon={<i />} onPress={handlePress}>
                Support
              </Sidebar.RailItem>
            </Sidebar.Rail>
          </Sidebar>
        </Sidebar.Provider>
      </MarigoldProvider>
    );

    // No href and no section nav → rendered as <a role="button">, which gets
    // no native keyboard activation from the browser.
    const item = screen.getByRole('button', { name: 'Support' });
    expect(item).not.toHaveAttribute('href');
    item.focus();

    await user.keyboard('{Enter}');

    expect(handlePress).toHaveBeenCalledTimes(1);

    await user.keyboard(' ');

    expect(handlePress).toHaveBeenCalledTimes(2);
  });

  test('router useHref rewrites the rendered href while navigate gets the raw path', async () => {
    const navigate = vi.fn();
    render(
      <RouterProvider navigate={navigate} useHref={href => `/base${href}`}>
        <MarigoldProvider theme={theme}>
          <Sidebar.Provider>
            <Sidebar>
              <Sidebar.Rail current="/tickets">
                <Sidebar.RailItem id="tickets" icon={<i />} href="/tickets">
                  Tickets
                </Sidebar.RailItem>
                <Sidebar.RailItem id="reports" icon={<i />} href="/reports">
                  Berichte
                </Sidebar.RailItem>
              </Sidebar.Rail>
            </Sidebar>
          </Sidebar.Provider>
        </MarigoldProvider>
      </RouterProvider>
    );
    const link = screen.getByRole('link', { name: 'Berichte' });

    expect(link).toHaveAttribute('href', '/base/reports');

    await user.click(link);

    expect(navigate).toHaveBeenCalledWith('/reports', undefined);
  });
});

describe('explicit active override', () => {
  test('an active section wins over href matching and selects its panel', () => {
    render(
      <MarigoldProvider theme={theme}>
        <Sidebar.Provider>
          <Sidebar>
            {/* The URL matches "Tickets", but the explicit flag outranks it. */}
            <Sidebar.Rail current="/tickets/meine">
              <Sidebar.RailItem id="tickets" icon={<i />}>
                Tickets
                <Sidebar.Nav aria-label="Tickets">
                  <Sidebar.Item href="/tickets/meine">
                    Meine Tickets
                  </Sidebar.Item>
                </Sidebar.Nav>
              </Sidebar.RailItem>
              <Sidebar.RailItem id="hilfe" icon={<i />} active>
                Hilfe
                <Sidebar.Nav aria-label="Hilfe">
                  <Sidebar.Item href="/hilfe/faq">FAQ</Sidebar.Item>
                </Sidebar.Nav>
              </Sidebar.RailItem>
            </Sidebar.Rail>
          </Sidebar>
        </Sidebar.Provider>
      </MarigoldProvider>
    );

    expect(screen.getByRole('link', { name: 'Hilfe' })).toHaveAttribute(
      'aria-current',
      'true'
    );
    expect(screen.getByRole('link', { name: 'Tickets' })).not.toHaveAttribute(
      'aria-current'
    );
    expect(screen.getByRole('heading', { name: 'Hilfe' })).toBeInTheDocument();
  });
});

describe('panel nav props', () => {
  const renderRail = (nav: { current?: string; 'aria-label'?: string }) =>
    render(
      <MarigoldProvider theme={theme}>
        <Sidebar.Provider>
          <Sidebar>
            <Sidebar.Rail current="/tickets/meine">
              <Sidebar.RailItem id="tickets" icon={<i />}>
                Tickets
                <Sidebar.Nav {...nav}>
                  <Sidebar.Item href="/tickets/meine">
                    Meine Tickets
                  </Sidebar.Item>
                  <Sidebar.Item href="/tickets/alle">Alle Tickets</Sidebar.Item>
                </Sidebar.Nav>
              </Sidebar.RailItem>
            </Sidebar.Rail>
          </Sidebar>
        </Sidebar.Provider>
      </MarigoldProvider>
    );

  test('the panel nav takes the rail’s current and the section title as its name', () => {
    renderRail({});

    const panel = screen.getByRole('navigation', { name: 'Tickets' });
    expect(
      within(panel).getByRole('link', { name: 'Meine Tickets' })
    ).toHaveAttribute('aria-current', 'page');
  });

  test('a current set on the panel nav itself wins over the rail’s', () => {
    renderRail({ current: '/tickets/alle', 'aria-label': 'Ticketliste' });

    const panel = screen.getByRole('navigation', { name: 'Ticketliste' });
    expect(
      within(panel).getByRole('link', { name: 'Alle Tickets' })
    ).toHaveAttribute('aria-current', 'page');
    expect(
      within(panel).getByRole('link', { name: 'Meine Tickets' })
    ).not.toHaveAttribute('aria-current');
  });
});
