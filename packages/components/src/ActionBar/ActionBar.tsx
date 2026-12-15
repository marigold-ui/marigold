import * as m from 'motion/react-m';
import type { ReactNode, Ref } from 'react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Toolbar } from 'react-aria-components/Toolbar';
import { Provider } from 'react-aria-components/slots';
import { FocusScope } from '@react-aria/focus';
import { useLocalizedStringFormatter } from '@react-aria/i18n';
import { useKeyboard } from '@react-aria/interactions';
import { useIsSSR } from '@react-aria/ssr';
import {
  getScrollParent,
  useEnterAnimation,
  useExitAnimation,
  useResizeObserver,
} from '@react-aria/utils';
import { cn, useClassNames } from '@marigold/system';
import { ButtonContext } from '../Button/Context';
import { IconButton } from '../IconButton/IconButton';
import { X } from '../icons/X';
import { intlMessages } from '../intl/messages';
import { MotionFeatures } from '../lazyMotion';
import { useActionBarContext } from './ActionBarContext';

// Cascade a ghost/default look onto plain `<Button>` children; a local
// `variant`/`size` still wins, so an icon-only action opts into `size="icon"`.
const actionButtonContext = { variant: 'ghost', size: 'default' } as const;

export interface ActionBarProps {
  /**
   * The action buttons to display.
   */
  children?: ReactNode;

  /**
   * The element's unique identifier.
   */
  id?: string;

  /**
   * Handler that is called when the ActionBar clear button is pressed.
   */
  onClearSelection?: () => void;

  /**
   * The number of selected items that the ActionBar is currently linked to.
   * If 0, the ActionBar is hidden.
   * @default 0
   */
  selectedItemCount?: number | 'all';

  /**
   * Variant of the ActionBar.
   */
  variant?: string;

  /**
   * Size of the ActionBar.
   */
  size?: string;
}

// What must stay visible: the whole row in a grid, or a control's label, which
// holds a checkbox's visually hidden input.
const getFocusBottom = (target: Element) => {
  const row = target.closest('[role=row]');
  if (row) return row.getBoundingClientRect().bottom;
  const labels =
    target instanceof HTMLInputElement ? [...(target.labels ?? [])] : [];
  return Math.max(
    ...[target, ...labels].map(el => el.getBoundingClientRect().bottom)
  );
};

// Inner
// ---------------
interface ActionBarInnerProps {
  id?: string;
  children?: ReactNode;
  onClearSelection?: () => void;
  onHeightChange?: (height: number) => void;
  lastCount: number | 'all';
  isExiting: boolean;
  variant?: string;
  size?: string;
}

const ActionBarInner = ({
  id,
  children,
  onClearSelection,
  onHeightChange,
  lastCount,
  isExiting,
  variant,
  size,
  ref: forwardedRef,
}: ActionBarInnerProps & { ref?: Ref<HTMLDivElement> }) => {
  const internalRef = useRef<HTMLDivElement>(null);
  const ref = (forwardedRef ??
    internalRef) as React.RefObject<HTMLDivElement | null>;
  const isEntering = useEnterAnimation(ref);

  const reportHeight = useCallback(() => {
    const bar = ref.current;
    // Its own width, for a container that centres the bar in what it shows,
    // like a Table that scrolls sideways (DST-2067). Sticky insets can't read
    // the box they position, so the bar hands it over.
    bar?.style.setProperty('--actionbar-width', `${bar.offsetWidth}px`);
    onHeightChange?.(bar?.offsetHeight ?? 0);
  }, [onHeightChange, ref]);

  // Measured before the first paint, so a Table can make room for the bar
  // without a frame where it pushes the content down at full height.
  useLayoutEffect(() => {
    reportHeight();
  }, [reportHeight]);

  // Observed here, not in the outer: `useResizeObserver` reads `ref.current` on
  // mount only, and the outer renders `null` until something is selected.
  useResizeObserver({ ref, onResize: reportHeight });

  // Keeps focus from hiding under the pinned bar (WCAG 2.4.11). Sticky, the bar
  // only moves within its parent, so that is all it can cover and all it watches.
  useEffect(() => {
    const bar = ref.current;
    const scope = bar?.parentElement;
    if (!bar || !scope || isExiting) return;

    let frame = 0;
    const clear = (target: Element) => {
      // What follows the bar is never under it, pinned or not.
      const follows =
        bar.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING;
      if (follows) return;
      cancelAnimationFrame(frame);
      // After React Aria has scrolled the target into view.
      frame = requestAnimationFrame(() => {
        if (!target.isConnected) return;

        // The bar's own pin offset doubles as the gap to keep above it.
        const gap = parseFloat(getComputedStyle(bar).bottom) || 0;
        const overlap =
          getFocusBottom(target) - (bar.getBoundingClientRect().top - gap);
        if (overlap <= 0) return;

        // Known limit: a list scrolling inside a `Scrollable` that pins the bar stays covered.
        getScrollParent(target).scrollBy({ top: overlap });
      });
    };
    const onFocusIn = ({ target }: FocusEvent) => {
      if (target instanceof Element && !bar.contains(target)) clear(target);
    };

    // Selecting with Space brings the bar up over the focused row without moving
    // focus. Measured once it has slid in, as the slide offsets its rectangle.
    const focused = document.activeElement;
    if (
      !isEntering &&
      focused &&
      scope.contains(focused) &&
      !bar.contains(focused)
    ) {
      clear(focused);
    }

    scope.addEventListener('focusin', onFocusIn);
    return () => {
      scope.removeEventListener('focusin', onFocusIn);
      cancelAnimationFrame(frame);
    };
  }, [ref, isEntering, isExiting]);

  const classNames = useClassNames({
    component: 'ActionBar',
    variant,
    size,
  });
  const stringFormatter = useLocalizedStringFormatter(intlMessages);

  const {
    keyboardProps: { onKeyDown, onKeyUp },
  } = useKeyboard({
    onKeyDown: e => {
      if (e.key === 'Escape' && onClearSelection) {
        e.preventDefault();
        onClearSelection();
      }
    },
  });

  return (
    <FocusScope restoreFocus>
      <MotionFeatures>
        <m.div
          layout
          ref={ref}
          id={id}
          data-actionbar
          onKeyDown={onKeyDown}
          onKeyUp={onKeyUp}
          className={cn(
            classNames.container,
            'sticky bottom-(--actionbar-offset,8px) z-30 mx-auto w-max'
          )}
          transition={{
            layout: { type: 'spring', stiffness: 500, damping: 30, mass: 0.5 },
          }}
          data-entering={isEntering || undefined}
          data-exiting={isExiting || undefined}
        >
          <div className={classNames.selection}>
            {onClearSelection && (
              <IconButton
                aria-label={stringFormatter.format('clearSelectionAriaLabel')}
                onPress={onClearSelection}
                className={classNames.clearButton}
              >
                <X />
              </IconButton>
            )}

            <div className={classNames.count}>
              {lastCount === 'all'
                ? stringFormatter.format('selectedAll')
                : stringFormatter.format('selectedCount', {
                    count: lastCount,
                  })}
            </div>
          </div>

          <Provider values={[[ButtonContext, actionButtonContext]]}>
            <Toolbar
              className={classNames.toolbar}
              aria-label={stringFormatter.format('bulkActionsAriaLabel')}
            >
              {children}
            </Toolbar>
          </Provider>
        </m.div>
      </MotionFeatures>

      {/* Screen reader announcement when ActionBar appears */}
      {!isExiting && (
        <div className="sr-only" role="status" aria-live="polite">
          {stringFormatter.format('actionsAvailable')}
        </div>
      )}
    </FocusScope>
  );
};

// Outer
// ---------------
const ActionBar = ({
  children,
  id,
  onClearSelection: onClearSelectionProp,
  selectedItemCount: selectedItemCountProp,
  variant,
  size,
  ref: forwardedRef,
}: ActionBarProps & { ref?: Ref<HTMLDivElement> }) => {
  const context = useActionBarContext();
  const selectedItemCount =
    selectedItemCountProp ?? context?.selectedItemCount ?? 0;
  const onClearSelection = onClearSelectionProp ?? context?.onClearSelection;
  const onHeightChange = context?.onHeightChange;
  const isSSR = useIsSSR();

  // Internal ref for exit animation
  const internalRef = useRef<HTMLDivElement>(null);
  const ref = (forwardedRef ??
    internalRef) as React.RefObject<HTMLDivElement | null>;

  const isOpen = selectedItemCount !== 0;
  const isExiting = useExitAnimation(ref, isOpen);
  const shouldRender = !isSSR && (isOpen || isExiting);

  useLayoutEffect(() => {
    if (shouldRender) return;
    onHeightChange?.(0);
  }, [shouldRender, onHeightChange]);

  // Retain last count so we don't flash "0 selected" during exit animation
  const [lastCount, setLastCount] = useState(selectedItemCount);
  if (selectedItemCount !== 0 && selectedItemCount !== lastCount) {
    setLastCount(selectedItemCount);
  }

  // Nothing to render
  if (!shouldRender) {
    return null;
  }

  return (
    <ActionBarInner
      ref={ref}
      id={id}
      onClearSelection={onClearSelection}
      onHeightChange={onHeightChange}
      lastCount={lastCount}
      isExiting={isExiting}
      variant={variant}
      size={size}
    >
      {children}
    </ActionBarInner>
  );
};

export { ActionBar };
