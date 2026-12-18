import type { HTMLAttributes, MouseEvent, ReactNode, Ref } from 'react';
import {
  use,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import { useLocalizedStringFormatter } from '@react-aria/i18n';
import { cn, useClassNames } from '@marigold/system';
import { focusLandmark } from '../Page/focusLandmark';
import { SidebarContext, SidebarProvider } from '../Sidebar/Context';
import { intlMessages } from '../intl/messages';
import { AppShellContext } from './Context';

// Props
// ---------------
type RemovedProps = 'className' | 'style';

export interface AppShellProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  RemovedProps
> {
  /**
   * Default open state for the sidebar on desktop. `<AppShell>` manages the
   * `Sidebar.Provider` internally, so this is the common way to set the
   * sidebar's initial state.
   *
   * For controlled sidebar state (`open` / `onOpenChange`) or to set the
   * sidebar's `variant` / `size`, render your own `<Sidebar.Provider>` around
   * `<AppShell>` — it is detected automatically and used instead of the
   * internal one.
   * @default true
   */
  defaultSidebarOpen?: boolean;
  /**
   * A value that changes on navigation, usually the current pathname. When it
   * changes, focus moves to the new page's `<h1>`, or to its `<main>` when the
   * page has no `<Title>`, so screen-reader and keyboard users notice the new
   * screen. The initial load never moves focus, and neither does the first
   * value after `undefined`, so pass `undefined` until your router knows the
   * current route. This works whether the app keeps one `<Page>` across routes
   * or renders a `<Page>` per route. A route that renders no `<Page>` leaves
   * the focus move pending, and the next `<Page>` to render takes it. Leave it
   * out to handle focus yourself.
   */
  routeKey?: string;
  /**
   * Children of the component. Place `<Sidebar>`, `<TopNavigation>`, and
   * `<Page>` directly as children — each owns its own grid area, so the order
   * does not matter.
   */
  children?: ReactNode;
  /** Ref to the DOM element the component renders. */
  ref?: Ref<HTMLDivElement>;
}

// Component
// ---------------
/**
 * `<AppShell>` is the CSS Grid frame for an application: a full-height sidebar,
 * a top bar, and the page area. It positions `<Sidebar>`, `<TopNavigation>`,
 * and `<Page>` via named grid areas and absorbs the `Sidebar.Provider` for the
 * common case.
 */
export const AppShell = ({
  defaultSidebarOpen,
  routeKey,
  children,
  ref,
  ...props
}: AppShellProps) => {
  // Detect an outer `Sidebar.Provider`. When present we pass through and let
  // the consumer own sidebar state (controlled open, variant, size); otherwise
  // we absorb the provider so the toggle and the sidebar share state without
  // any boilerplate.
  const hasOuterProvider = use(SidebarContext) !== null;

  const mainId = useId();
  const mainRef = useRef<HTMLElement>(null);

  // The shell stays mounted across routes, so it notices a navigation even when
  // every route renders its own `<Page>`. The page then moves focus itself.
  const previousRouteKeyRef = useRef(routeKey);
  const pendingFocusRef = useRef(false);
  // A layout effect runs before the passive effects of the same commit, so the
  // new page's effect already sees the pending navigation.
  useLayoutEffect(() => {
    const previous = previousRouteKeyRef.current;
    previousRouteKeyRef.current = routeKey;
    // The first key (initial load, or a router that just became ready) is not
    // a navigation.
    if (previous === undefined || routeKey === undefined) {
      pendingFocusRef.current = false;
      return;
    }
    if (previous !== routeKey) {
      pendingFocusRef.current = true;
    }
  }, [routeKey]);

  const claimRouteFocus = useCallback(() => {
    const pending = pendingFocusRef.current;
    pendingFocusRef.current = false;
    return pending;
  }, []);

  const contextValue = useMemo(
    () => ({ mainId, mainRef, routeKey, claimRouteFocus }),
    [mainId, routeKey, claimRouteFocus]
  );
  const stringFormatter = useLocalizedStringFormatter(intlMessages);
  const skipLinkClassNames = useClassNames({
    component: 'Button',
    variant: 'secondary',
  });

  const skipToMain = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const main = mainRef.current;
    if (main && focusLandmark(main)) {
      main.addEventListener('blur', () => main.removeAttribute('tabindex'), {
        once: true,
      });
    }
  };

  const grid = (
    <div
      ref={ref}
      // The header row is `auto` — its height comes from `<TopNavigation>`.
      // Single-column sidebar → sidebar-first (sidebar full height, top bar to
      // its right). Two-level rail (detected via the aside's `data-rail`) →
      // header-first: the top bar spans full width so its brand never moves
      // when the panel collapses, and the rail hangs below it.
      className={cn(
        // --ui-viewport-height lets a bounded container (docs demos, embedded
        // shells) stand in for the browser viewport the shell normally fills.
        'grid min-h-[var(--ui-viewport-height,100dvh)] grid-cols-[auto_1fr] grid-rows-[auto_1fr]',
        "[grid-template-areas:'sidebar_header'_'sidebar_main']",
        "[&:has([data-rail])]:[grid-template-areas:'header_header'_'sidebar_main']"
      )}
      {...props}
    >
      <a
        href={`#${mainId}`}
        onClick={skipToMain}
        className={cn(
          skipLinkClassNames,
          'fixed top-2 left-2 z-10 not-focus:sr-only!'
        )}
      >
        {stringFormatter.format('skipToMainContent')}
      </a>
      <AppShellContext value={contextValue}>{children}</AppShellContext>
    </div>
  );

  if (hasOuterProvider) {
    return grid;
  }

  return (
    <SidebarProvider defaultOpen={defaultSidebarOpen}>{grid}</SidebarProvider>
  );
};
