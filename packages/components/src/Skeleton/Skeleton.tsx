import type { Ref } from 'react';
import { useLayoutEffect } from 'react';
import { useObjectRef } from '@react-aria/utils';
import type { HeightProp, WidthProp } from '@marigold/system';
import {
  cn,
  createHeightVar,
  createWidthVar,
  isFraction,
  useClassNames,
} from '@marigold/system';
import { alignInCell } from '../utils/skeleton.utils';

// Runs the theme's pulse as if it had started at page load, so every skeleton
// pulses in step. A negative delay instead of `getAnimations()`, which Chrome
// scans all animations of the page for: quadratic with many skeletons.
// jsdom and happy-dom have no document timeline, so skip it there.
const syncPulse = (el: HTMLElement | null) => {
  const now = document.timeline?.currentTime;
  if (el && typeof now === 'number') el.style.animationDelay = `-${now}ms`;
};

// Content-based sizes give an empty box no size, so a placeholder can't use them.
type ContentSize = 'auto' | 'fit' | 'min' | 'max';

// Props
// ---------------
export interface SkeletonProps {
  /**
   * Width of the placeholder. Accepts spacing-scale values (`32`), fractions
   * (`"1/2"`) and `"full"`. Overrides the width of the variant.
   * @default set by the variant, mostly `"full"`
   */
  width?: Exclude<WidthProp['width'], ContentSize>;
  /**
   * Height of the placeholder, on the spacing scale. Half steps are strings
   * (`"3.5"`). Overrides the height of the variant.
   * @default set by the variant
   */
  height?: Exclude<HeightProp['height'], ContentSize>;
  /**
   * What the placeholder stands in for. Each variant takes that component's
   * size from the theme, such as `button` or `badge`. `label` and
   * `description` are a form field's label and description. Other text, such
   * as a list item's, uses `text`. `rounded` fully rounds the ends, for round
   * images (equal `width` and `height`) and pills. Which values exist is
   * defined by the theme and listed in the "Appearance" section of the
   * component's documentation.
   * @default text
   */
  variant?:
    | 'text'
    | 'label'
    | 'description'
    | 'title'
    | 'field'
    | 'button'
    | 'badge'
    | 'tag'
    | 'rounded'
    | (string & {});
  /**
   * Size of the component it stands in for, such as `small` for a small
   * button. Which values exist is defined by the theme and listed in the
   * "Appearance" section of the component's documentation.
   * @default default
   */
  size?: 'default' | 'small' | 'large' | (string & {});
  /** Ref to the DOM element the component renders. */
  ref?: Ref<HTMLDivElement>;
}

// Component
// ---------------
export const Skeleton = ({
  ref,
  width,
  height,
  variant,
  size,
}: SkeletonProps) => {
  const classNames = useClassNames({ component: 'Skeleton', variant, size });
  const skeletonRef = useObjectRef(ref);

  // Sync before first paint, and again for a pulse that starts later (revealed, restarted).
  useLayoutEffect(() => syncPulse(skeletonRef.current), [skeletonRef]);

  return (
    // Decorative only: the loading region announces, not each placeholder.
    <div
      ref={skeletonRef}
      aria-hidden="true"
      onAnimationStart={e => syncPulse(e.currentTarget)}
      className={cn(
        classNames,
        // After the theme, so a prop overrides the size of the variant.
        width !== undefined && 'w-(--width)',
        height !== undefined && 'h-(--height)',
        // An empty box has no min-content, so a flex row would squeeze a fixed
        // size. A relative one may shrink, even where the variant is fixed.
        width !== undefined &&
          (width === 'full' || isFraction(`${width}`) ? 'shrink' : 'shrink-0'),
        alignInCell
      )}
      style={{
        ...(width !== undefined && createWidthVar('width', width)),
        ...(height !== undefined && createHeightVar('height', height)),
      }}
    />
  );
};
