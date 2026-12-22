import { useMemo, useRef } from 'react';
import type { ReactNode, Ref } from 'react';
import { useLocalizedStringFormatter } from '@react-aria/i18n';
import { isFocusVisible } from '@react-aria/interactions';
import { mergeRefs } from '@react-aria/utils';
import { cn } from '@marigold/system';
import { CloseButton } from '../CloseButton/CloseButton';
import { Sheet } from '../Overlay/Sheet';
import { intlMessages } from '../intl/messages';
import { useAutoFocus } from '../utils/useAutoFocus';
import { useSidebar } from './Context';

export interface SidebarModalProps {
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

/**
 * Moves focus into the freshly opened drawer: to the current item, else to the
 * visible branch that holds it, else to the close button.
 */
const focusDrawer = (
  drawer: HTMLElement | null,
  closeButton: HTMLElement | null
) => {
  if (!drawer) return;

  const targets = [
    drawer.querySelector<HTMLElement>('[aria-current="page"]:not([inert] *)'),
    drawer.querySelector<HTMLElement>('[aria-current="true"]:not([inert] *)'),
    closeButton,
  ];

  for (const target of targets) {
    // Checked before every attempt: an item without `href` can be unfocusable.
    if (drawer.contains(document.activeElement)) return;
    target?.focus({ focusVisible: isFocusVisible() } as FocusOptions);
  }
};

/**
 * The drawer's content. The sheet mounts it once per opening.
 */
const SidebarDrawer = ({ children, ref }: SidebarModalProps) => {
  const { state, toggleSidebar, classNames } = useSidebar();
  const stringFormatter = useLocalizedStringFormatter(intlMessages);
  // Kept apart from the forwarded ref, so an inline `ref` callback can't re-run
  // the effect and pull focus back while the drawer is open.
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const mergedRef = useMemo(() => mergeRefs(drawerRef, ref), [ref]);

  // The sheet focuses itself once it has slid in (ADR-0007). Pass that on.
  useAutoFocus(drawerRef, true, drawer =>
    focusDrawer(drawer, closeButtonRef.current)
  );

  return (
    <aside
      ref={mergedRef}
      data-state={state}
      // relative: anchor the absolute close button to the drawer.
      className={cn('relative h-full [grid-area:sidebar]', classNames.root)}
    >
      <CloseButton
        ref={closeButtonRef}
        aria-label={stringFormatter.format('closeNavigation')}
        className={cn('z-50', classNames.closeButton)}
        onPress={toggleSidebar}
      />
      <div
        className={cn(
          // The header row never collapses below the top-bar height: with
          // no `Sidebar.Header` the empty strip still holds the absolute
          // close button clear of the first nav row.
          "grid h-full grid-rows-[minmax(var(--spacing-topbar),auto)_1fr_auto] [grid-template-areas:'header'_'content'_'footer']",
          classNames.content
        )}
      >
        {children}
      </div>
    </aside>
  );
};

/**
 * The mobile drawer shell: a full-width sheet from the start edge (ADR-0007)
 * holding the sidebar `aside` with its header/content/footer grid. Shared by
 * the single-column `Sidebar` and the two-level `Sidebar.Rail` so both
 * collapse to the same drawer on small screens. A swipe toward the start
 * edge, Escape and the close button all close it.
 */
export const SidebarModal = ({ children, ref }: SidebarModalProps) => {
  const { state, toggleSidebar } = useSidebar();
  const stringFormatter = useLocalizedStringFormatter(intlMessages);

  return (
    <Sheet
      position="start"
      open={state === 'expanded'}
      onOpenChange={open => !open && toggleSidebar()}
      // The sheet is the dialog, so it carries the name the `aside` had.
      aria-label={stringFormatter.format('sidebar')}
    >
      <SidebarDrawer ref={ref}>{children}</SidebarDrawer>
    </Sheet>
  );
};
