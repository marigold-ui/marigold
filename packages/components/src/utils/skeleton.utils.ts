import type { ReactNode } from 'react';
import { Children } from 'react';
import type RAC from 'react-aria-components';

const skeletonPrefix = 'marigold-skeleton-';
/** The key of a skeleton row or item, so it never meets a consumer's key. */
export const skeletonKey = (index: number) => `${skeletonPrefix}${index}`;
export const isSkeletonKey = (key: RAC.Key) =>
  typeof key === 'string' && key.startsWith(skeletonPrefix);

/**
 * One line of text tall, so a skeleton bar sits where a line of text would,
 * and `alignY` centers a table row's checkbox or drag handle on the first or
 * last line of the text next to it. The zero-width space gives the box a line
 * height and a baseline without content. `String.raw` makes the class Tailwind
 * scans the same as the class that renders.
 */
export const lineBox = String.raw`flex h-lh items-center before:content-['\200b']`;

/** A block ignores text-align, so it follows an aligned table cell by margin. */
export const alignInCell =
  '[[data-cell-content].text-center_&]:mx-auto [[data-cell-content].text-right_&]:ml-auto';

/** Whether a collection's `items` or static `children` hold nothing to render. */
export const isEmptyCollection = <T>({
  items,
  children,
}: {
  items?: Iterable<T>;
  children?: ReactNode | ((item: T) => ReactNode);
}) => {
  // Checks for a first item instead of copying every row.
  if (items) return !!items[Symbol.iterator]().next().done;
  // A render function without `items` has nothing to render.
  if (typeof children === 'function') return true;
  // Unlike `Children.count`, drops `false` and `null` from `{loaded && rows}`.
  return Children.toArray(children).length === 0;
};
