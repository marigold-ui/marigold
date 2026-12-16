import { useEffect, useMemo, useRef } from 'react';
import type { ReactNode, Ref } from 'react';
import { Modal, ModalOverlay } from 'react-aria-components/Modal';
import { useLocalizedStringFormatter } from '@react-aria/i18n';
import {
  getInteractionModality,
  isFocusVisible,
} from '@react-aria/interactions';
import { mergeRefs, runAfterTransition } from '@react-aria/utils';
import { cn } from '@marigold/system';
import { CloseButton } from '../CloseButton/CloseButton';
import { intlMessages } from '../intl/messages';
import { useSidebar } from './Context';

export interface SidebarModalProps {
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

/**
 * Moves focus into the freshly opened drawer: to the current item, else to the
 * visible branch that holds it, else to the close button. Content that focuses
 * itself (`autoFocus`) wins.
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
 * The drawer's content. It only mounts while the drawer is open, so its mount
 * effect runs once per opening.
 */
const SidebarDrawer = ({ children, ref }: SidebarModalProps) => {
  const { state, toggleSidebar, classNames } = useSidebar();
  const stringFormatter = useLocalizedStringFormatter(intlMessages);
  // Kept apart from the forwarded ref, so an inline `ref` callback can't re-run
  // the effect and pull focus back while the drawer is open.
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const mergedRef = useMemo(() => mergeRefs(drawerRef, ref), [ref]);

  // A RAC `Modal` leaves initial focus to the `Dialog` inside it. The drawer
  // has none, so without this focus is lost to `<body>`, where the overlay
  // can't hear Escape.
  useEffect(() => {
    const focus = () => focusDrawer(drawerRef.current, closeButtonRef.current);

    // With a screen reader, React Aria delays `autoFocus` the same way. Queue
    // behind it, so content that focuses itself still goes first.
    if (getInteractionModality() === 'virtual') {
      return runAfterTransition(focus);
    }
    focus();
  }, []);

  return (
    <aside
      ref={mergedRef}
      // Keeps focus in the drawer when an empty spot is clicked. On `<body>`
      // the overlay can't hear Escape.
      tabIndex={-1}
      aria-label={stringFormatter.format('sidebar')}
      data-state={state}
      // relative: anchor the absolute close button to the drawer.
      className={cn(
        'relative h-full outline-none [grid-area:sidebar]',
        classNames.root
      )}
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
 * The mobile drawer shell: a dismissable overlay + modal holding the sidebar
 * `aside` with its header/content/footer grid. Shared by the single-column
 * `Sidebar` and the two-level `Sidebar.Rail` so both collapse to the same
 * full-width drawer on small screens.
 */
export const SidebarModal = ({ children, ref }: SidebarModalProps) => {
  const { state, toggleSidebar, classNames } = useSidebar();

  return (
    <ModalOverlay
      isOpen={state === 'expanded'}
      onOpenChange={open => !open && toggleSidebar()}
      className={cn(
        'fixed inset-0 z-50 h-(--visual-viewport-height)',
        classNames.overlay
      )}
      isDismissable
    >
      <Modal className={classNames.modal}>
        <SidebarDrawer ref={ref}>{children}</SidebarDrawer>
      </Modal>
    </ModalOverlay>
  );
};
