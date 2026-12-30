import type { RefObject } from 'react';
import { useLayoutEffect, useRef } from 'react';
import { useResizeObserver } from '@react-aria/utils';

const TIMING = { duration: 250, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' };

/**
 * Animates the width of an intrinsically sized (`w-max`) element when a render
 * changes it. Meanwhile its children keep their final width and the overflow is
 * clipped, so they are cropped instead of squashed or scrolled. Does nothing
 * under `prefers-reduced-motion`.
 */
export const useAnimatedWidth = (ref: RefObject<HTMLElement | null>): void => {
  const widthRef = useRef<number>(undefined);
  const animationsRef = useRef<Animation[]>([]);

  const isRunning = () =>
    animationsRef.current.some(({ playState }) => playState === 'running');

  // Only records a width that changed without a render, so the next animation
  // doesn't start from an old one.
  useResizeObserver({
    ref,
    onResize: () => {
      if (!isRunning()) widthRef.current = ref.current?.offsetWidth;
    },
  });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const from = isRunning() ? el.offsetWidth : widthRef.current;
    animationsRef.current.forEach(animation => animation.cancel());
    animationsRef.current = [];
    const to = el.offsetWidth;
    widthRef.current = to;

    if (
      from === undefined ||
      from === to ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const children = [...el.children].map(child => ({
      child,
      minWidth: `${child.getBoundingClientRect().width}px`,
    }));

    animationsRef.current = [
      el.animate(
        [
          { width: `${from}px`, overflow: 'hidden' },
          { width: `${to}px`, overflow: 'hidden' },
        ],
        TIMING
      ),
      ...children.map(({ child, minWidth }) =>
        child.animate([{ minWidth }, { minWidth }], TIMING)
      ),
    ];
  });
};
