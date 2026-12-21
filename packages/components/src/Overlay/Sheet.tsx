import {
  type Ref,
  type RefObject,
  use,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import type RAC from 'react-aria-components';
import { OverlayTriggerStateContext } from 'react-aria-components/Dialog';
import {
  Sheet as RACSheet,
  SheetBackdrop,
  SheetContent,
  SheetOverlay,
} from 'react-aria-components/Sheet';
import { DismissButton } from '@react-aria/overlays';
import { useEffectEvent } from '@react-aria/utils';
import { cn, useClassNames } from '@marigold/system';
import { ResetButtonContext } from '../Button/ResetButtonContext';

// Internal Usage Notes
// ---------------
// Shell for small-screen edge overlays (ADR-0007): backdrop, swipe-to-dismiss,
// dismissal, z-index. Consumers like `<Tray>` render their parts as children.
// RAC's `SheetContent` is the dialog, so dialog props go here.
//
// Edge follows purpose (ADR-0007): contextual tasks come from the bottom
// (`Tray`), navigation from the start edge (the mobile `Sidebar`). RAC slides
// the sheet in from that edge by scrolling, so the enter, exit and swipe all
// mirror in right-to-left locales without a keyframe of ours.

// Props
// ---------------
export interface SheetProps extends Omit<
  RAC.SheetContentProps,
  'className' | 'style'
> {
  /**
   * Whether the overlay is open (controlled). Leave it unset inside a
   * trigger, which then owns the open state.
   */
  open?: boolean;

  /**
   * Handler called when the open state changes. Only called together with
   * `open`. Inside a trigger, use the trigger's `onOpenChange` instead.
   */
  onOpenChange?: (isOpen: boolean) => void;

  /**
   * The edge the sheet slides in from and is swiped back to. `bottom` sizes
   * to its content (capped below the visible viewport). `start` fills the
   * viewport and mirrors to the right edge in right-to-left locales.
   * @default 'bottom'
   */
  position?: 'bottom' | 'start';

  /**
   * How tall a `bottom` sheet is: `content` sizes it to its content,
   * `full` fills the space available to it. Both stay below the visible
   * viewport. Ignored for `start`, which always fills the viewport.
   * @default 'content'
   */
  height?: 'content' | 'full';

  /**
   * Whether swiping it away, pressing Escape and pressing outside close the
   * overlay. The three can't be set separately.
   * @default true
   */
  dismissable?: boolean;

  /**
   * Ref to the dialog element.
   */
  ref?: Ref<HTMLElement>;

  /**
   * Render a second hidden dismiss button after the dialog, see
   * `SheetDismissButton`. Only when `dismissable`.
   * @default false
   */
  dismissButtonAfter?: boolean;
}

/** Keeps actions above the software keyboard (DST-1739), RAC never resizes. */
const SHEET_MAX_HEIGHT =
  '[--sheet-available:calc(var(--visual-viewport-height)*0.95)] max-h-(--sheet-available)';

/**
 * Layout per edge: `surface` is RAC's `Sheet`, `content` its `SheetContent`.
 * A bottom sheet lifts above the keyboard, a start sheet fills the height.
 */
const SHEET_LAYOUT = {
  bottom: {
    surface: '-top-(--sheet-keyboard,0px)',
    // Until `pinSheetContent` measures it, nothing surrounds the content.
    content: cn(SHEET_MAX_HEIGHT, '[--sheet-chrome:0px]'),
  },
  start: {
    // Content box, so `overscrollPadding` adds to the width instead of
    // eating it. `self-start` undoes RAC's vertical centring.
    surface:
      'box-content self-start h-[calc(100dvh-var(--sheet-keyboard,0px))]',
    // 1px short, so a swiped-out dialog ends past the viewport edge and RAC's
    // IntersectionObserver sees it leave. `!` beats RAC's inline `width: 100%`.
    content: 'h-full w-[calc(100%-1px)]!',
  },
} as const;

/** Longest a slide-in may take before it is ended by hand, in ms (normal is ~300). */
const SLIDE_IN_LIMIT = 1000;

// Helpers
// ---------------
/**
 * Ends a slide-in that is still running after `SLIDE_IN_LIMIT`. RAC's slide-in
 * waits for `scrollend`, which Safari before 26.2 never fires, and until it
 * ends focus stays outside and the page behind is not hidden.
 */
const endSlideIn = (overlay: HTMLElement) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const start = () => {
    observer.disconnect();
    timer = setTimeout(() => {
      if (overlay.hasAttribute('data-entering')) {
        overlay
          .querySelector('[data-sheet-scroll]')
          ?.dispatchEvent(new Event('scrollend'));
      }
    }, SLIDE_IN_LIMIT);
  };
  // On touch devices RAC waits for the keyboard first, so time from the slide-in's start.
  const observer = new MutationObserver(() => {
    if (overlay.hasAttribute('data-entering')) start();
  });

  if (overlay.hasAttribute('data-entering')) {
    start();
  } else {
    observer.observe(overlay, {
      attributes: true,
      attributeFilter: ['data-entering'],
    });
  }

  return () => {
    observer.disconnect();
    clearTimeout(timer);
  };
};

/**
 * Publishes how much of the layout viewport the on-screen keyboard covers as
 * `--sheet-keyboard`. iOS keeps the layout viewport and RAC keeps the sheet at
 * its bottom, behind the keyboard, so the sheet lifts itself by this much.
 */
const trackKeyboard = (overlay: HTMLElement) => {
  const viewport = window.visualViewport;
  if (!viewport) {
    return;
  }
  let last = -1;
  const update = () => {
    const covered = Math.max(
      0,
      document.documentElement.clientHeight -
        viewport.height -
        viewport.offsetTop
    );
    // Fires per frame while iOS pans, only a changed value needs a write.
    if (covered === last) return;
    last = covered;
    overlay.style.setProperty('--sheet-keyboard', `${covered}px`);
  };
  update();
  viewport.addEventListener('resize', update);
  viewport.addEventListener('scroll', update);

  return () => {
    viewport.removeEventListener('resize', update);
    viewport.removeEventListener('scroll', update);
  };
};

/**
 * Pins sheet content at `height` so the sheet does not shrink while the
 * content changes, capped so the sheet still fits `--sheet-available`.
 * Publishes the space around the content (handle, title, actions) as
 * `--sheet-chrome` on the sheet, for content that needs a fixed height.
 */
export const pinSheetContent = (node: HTMLElement, height: number) => {
  const sheet = node.closest<HTMLElement>('[data-sheet-content]');
  if (!sheet) {
    return;
  }
  sheet.style.setProperty('--sheet-chrome', `${sheet.offsetHeight - height}px`);
  node.style.minHeight = `min(${height}px, calc(var(--sheet-available) - var(--sheet-chrome)))`;
};

/**
 * Ref callback that keeps `pinSheetContent` up to date while the content
 * grows, for content that renders late (a React Aria collection fills its
 * items in a second pass). It only grows, so filtering never shrinks the
 * sheet. Content that is complete on first render can pin once instead.
 */
export const followSheetContent = (node: HTMLElement | null) => {
  if (!node) {
    return;
  }
  let pinned = 0;
  const observer = new ResizeObserver(() => {
    const height = node.offsetHeight;
    if (height <= pinned) {
      return;
    }
    pinned = height;
    pinSheetContent(node, pinned);
  });
  observer.observe(node);

  return () => observer.disconnect();
};

/**
 * RAC's modal renders a hidden dismiss button before the dialog. VoiceOver on
 * iOS moves through a sheet by swiping, so this second one after the dialog
 * lets screen reader users leave from either end, which matters when no visible
 * close is shown (DSTSUP-344, ADR-0013). `<Tray>` turns it on for every tray,
 * since a menu tray shows no visible close. `Drawer` and `Sidebar` always show
 * a close, so they keep a single one. Like RAC's, it sits outside the
 * dialog, so a query inside the dialog does not see it.
 */
const SheetDismissButton = () => {
  const state = use(OverlayTriggerStateContext);

  return <DismissButton onDismiss={() => state?.close()} />;
};

/**
 * Closes the sheet on Escape while it slides in. RAC (1.23) hears Escape only
 * from inside the sheet but moves focus in only once it has entered, so until
 * then the key lands on the trigger and is lost. Stops once focus is inside.
 */
const SheetEarlyEscape = ({
  overlayRef,
}: {
  overlayRef: RefObject<HTMLDivElement | null>;
}) => {
  const state = use(OverlayTriggerStateContext);
  // RAC's state is a new object every render, so the effect runs only once.
  const close = useEffectEvent(() => state?.close());

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay || overlay.contains(document.activeElement)) return;

    const listeners = new AbortController();
    document.addEventListener(
      'keydown',
      event => {
        if (event.key !== 'Escape') return;
        // Consumed, so an overlay the sheet was opened from stays open.
        event.preventDefault();
        event.stopPropagation();
        close();
      },
      { capture: true, signal: listeners.signal }
    );
    overlay.addEventListener('focusin', () => listeners.abort(), {
      signal: listeners.signal,
    });

    return () => listeners.abort();
  }, [overlayRef]);

  return null;
};

// Component
// ---------------
export const Sheet = ({
  open,
  onOpenChange,
  position = 'bottom',
  height = 'content',
  dismissable = true,
  dismissButtonAfter = false,
  children,
  ref,
  ...props
}: SheetProps) => {
  const classNames = useClassNames({ component: 'Sheet' });
  const layout = SHEET_LAYOUT[position];
  const isBottom = position === 'bottom';
  const overlayRef = useRef<HTMLDivElement>(null);
  const overlayCallbackRef = useCallback((overlay: HTMLDivElement | null) => {
    overlayRef.current = overlay;
    if (!overlay) {
      return;
    }
    const stopKeyboard = trackKeyboard(overlay);
    const stopSlideIn = endSlideIn(overlay);

    return () => {
      stopKeyboard?.();
      stopSlideIn();
    };
  }, []);

  return (
    <SheetOverlay
      ref={overlayCallbackRef}
      isOpen={open}
      onOpenChange={onOpenChange}
      position={position}
      preventDismissal={!dismissable}
      // Closing mid slide-in skips RAC's focus restore, and a press outside
      // moves focus away, so it waits. Escape doesn't, see `SheetEarlyEscape`.
      shouldCloseOnInteractOutside={() =>
        !overlayRef.current?.hasAttribute('data-entering')
      }
      className="z-50"
    >
      <SheetBackdrop
        className={classNames.backdrop}
        // The theme's `fade-in`, kept in the CSS by `--animate-fade-in`.
        swipeAnimation="fade-in"
      />
      <RACSheet
        overscrollPadding
        // The background lives here, so the surface moves with its content.
        className={cn(layout.surface, classNames.container)}
      >
        <ResetButtonContext>
          <SheetContent
            {...props}
            // RAC types the dialog as a div, consumers hold an HTMLElement ref.
            ref={ref as Ref<HTMLDivElement>}
            className={cn(
              'flex flex-col',
              layout.content,
              // `!` beats RAC's inline `height: 100%`.
              isBottom && height === 'full' && 'h-(--sheet-available)!',
              classNames.content
            )}
          >
            {renderProps => (
              <>
                {/* Visual cue only, the whole sheet is swipeable. */}
                {isBottom && (
                  <div className={cn('shrink-0', classNames.dragHandle)} />
                )}
                {typeof children === 'function'
                  ? children(renderProps)
                  : children}
              </>
            )}
          </SheetContent>
        </ResetButtonContext>
        {dismissable && dismissButtonAfter && <SheetDismissButton />}
        {dismissable && <SheetEarlyEscape overlayRef={overlayRef} />}
      </RACSheet>
    </SheetOverlay>
  );
};
