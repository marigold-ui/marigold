import type { ReactNode } from 'react';
import { Children } from 'react';

const skeletonPrefix = 'marigold-skeleton-';
/** The key of a skeleton row or item, so it never meets a consumer's key. */
export const skeletonKey = (index: number) => `${skeletonPrefix}${index}`;

/**
 * One line of text tall, so a bar or a row's control sits on a line of text.
 * The zero-width space gives the box a line height and a baseline.
 * `String.raw` keeps the scanned class the same as the rendered one.
 */
export const lineBox = String.raw`flex h-lh items-center before:content-['\200b']`;

/** A block ignores text-align, so it follows an aligned table cell by margin. */
export const alignInCell =
  '[[data-cell-content].text-center_&]:mx-auto [[data-cell-content].text-right_&]:ml-auto';

/** The skeleton rows' height: the average keeps the total, so nothing below moves. */
export const average = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

/** Whether a collection's `items` or static `children` hold nothing to render. */
export const isEmptyCollection = <T>({
  items,
  children,
}: {
  items?: Iterable<T>;
  children?: ReactNode | ((item: T) => ReactNode);
}) => {
  if (items) {
    const iterator = items[Symbol.iterator]();
    // A one-shot iterable, such as a generator, is its own iterator, so
    // peeking would use up its first item. Count it as not empty.
    if (Object.is(iterator, items)) return false;
    // Checks for a first item instead of copying every row.
    return !!iterator.next().done;
  }
  // A render function without `items` has nothing to render.
  if (typeof children === 'function') return true;
  // Unlike `Children.count`, drops `false` and `null` from `{loaded && rows}`.
  return Children.toArray(children).length === 0;
};

/** A negative or fractional count would hide the empty state or break the rows. */
export const skeletonCount = (count?: number) =>
  Math.max(0, Math.floor(count ?? 0));

/**
 * How many skeletons a collection shows: its count while loading with nothing
 * to render yet, else 0. Shared by Table and the GridList-based lists.
 */
export const skeletonsShown = <T>(
  loading: boolean | undefined,
  count: number | undefined,
  collection: {
    items?: Iterable<T>;
    children?: ReactNode | ((item: T) => ReactNode);
  }
) => (loading && isEmptyCollection(collection) ? skeletonCount(count) : 0);
