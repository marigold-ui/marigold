import type { RefObject } from 'react';
import { useLayoutEffect, useRef } from 'react';

const DURATION = 250;
const EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * Animates the width of an intrinsically sized (`w-max`) element when a render
 * changes it. Overflow is clipped meanwhile, so children are cropped instead of
 * squashed. Does nothing under `prefers-reduced-motion`.
 */
export const useAnimatedWidth = (ref: RefObject<HTMLElement | null>): void => {
  const widthRef = useRef<number>(undefined);
  const animationRef = useRef<Animation>(undefined);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const isRunning = animationRef.current?.playState === 'running';
    const from = isRunning ? el.offsetWidth : widthRef.current;
    animationRef.current?.cancel();
    const to = el.offsetWidth;
    widthRef.current = to;

    if (
      from === undefined ||
      from === to ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    animationRef.current = el.animate(
      [
        { width: `${from}px`, overflow: 'hidden' },
        { width: `${to}px`, overflow: 'hidden' },
      ],
      { duration: DURATION, easing: EASING }
    );
  });
};
