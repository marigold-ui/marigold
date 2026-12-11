import type { CSSProperties, ReactNode, RefObject } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { useLocalizedStringFormatter } from '@react-aria/i18n';
import { announce } from '@react-aria/live-announcer';
import { cn } from '@marigold/system';
import { Skeleton } from '../Skeleton/Skeleton';
import { intlMessages } from '../intl/messages';
import { isEmptyCollection, lineBox } from './skeleton.utils';

// Shared by the GridList-based lists, SelectList and ListView.

const skeletonPrefix = 'marigold-skeleton-item-';
export const skeletonItemKey = (index: number) => `${skeletonPrefix}${index}`;

/** What the next skeleton items copy from the last real items. */
interface ListSkeletonMeasure {
  itemHeight?: number;
  description: boolean;
}

const notMeasured: ListSkeletonMeasure = { description: false };

const sameMeasure = (a: ListSkeletonMeasure, b: ListSkeletonMeasure) =>
  a.itemHeight === b.itemHeight && a.description === b.description;

interface ListSkeletonOptions<T> {
  loading?: boolean;
  /** The list's skeleton count prop. */
  count?: number;
  items?: Iterable<T>;
  children?: ReactNode | ((item: T) => ReactNode);
  listRef: RefObject<HTMLElement | null>;
}

export const useListSkeleton = <T,>({
  loading,
  count,
  items,
  children,
  listRef,
}: ListSkeletonOptions<T>) => {
  const showsSkeletons =
    !!loading && !!count && isEmptyCollection({ items, children });

  // Read after paint from the real items, since only the next load needs it.
  const [measure, setMeasure] = useState(notMeasured);
  useEffect(() => {
    const list = listRef.current;
    if (!count || showsSkeletons || !list) return;
    const read = () => {
      const rows = Array.from(
        list.querySelectorAll<HTMLElement>(':scope > [role="row"]')
      ).slice(0, count);
      if (rows.length === 0) return;
      const heights = rows.map(row => row.getBoundingClientRect().height);
      const next = {
        // The average keeps the list's total height, so nothing below it moves.
        itemHeight: heights.reduce((sum, h) => sum + h, 0) / heights.length,
        description:
          rows.filter(row => row.querySelector('[slot="description"]')).length >
          rows.length / 2,
      };
      setMeasure(prev => (sameMeasure(prev, next) ? prev : next));
    };
    read();
    // A resize rewraps the text, so measure again. jsdom has no ResizeObserver.
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(read);
    observer.observe(list);
    return () => observer.disconnect();
  }, [count, showsSkeletons, listRef, items, children]);

  // A live region rendered with the list would mount with its text already in
  // it, which screen readers skip. The shared announcer's region exists ahead.
  const stringFormatter = useLocalizedStringFormatter(intlMessages);
  useEffect(() => {
    if (!loading) return;
    announce(stringFormatter.format('loadingMessage'), 'polite');
  }, [loading, stringFormatter]);

  const style = useMemo<CSSProperties | undefined>(
    () =>
      showsSkeletons && measure.itemHeight
        ? ({
            '--skeleton-item-height': `${measure.itemHeight}px`,
          } as CSSProperties)
        : undefined,
    [showsSkeletons, measure.itemHeight]
  );

  return {
    showsSkeletons,
    /** Names each placeholder, whose bars are hidden from screen readers. */
    textValue: stringFormatter.format('loadingMessage'),
    description: measure.description,
    /** Merge into the list's `style`: skeleton items keep the real items' height. */
    style,
    /** Add to the list's `className`, for the same reason. */
    className: showsSkeletons
      ? '[&>[role=row]]:h-(--skeleton-item-height)'
      : undefined,
  };
};

interface ListSkeletonContentProps {
  description: boolean;
  labelClassName?: string;
  descriptionClassName?: string;
}

/** A label bar, and a shorter description bar when the real items had one. */
export const ListSkeletonContent = ({
  description,
  labelClassName,
  descriptionClassName,
}: ListSkeletonContentProps) => (
  <>
    <div className={cn(labelClassName, lineBox)}>
      <Skeleton width="1/2" />
    </div>
    {description && (
      <div className={cn(descriptionClassName, lineBox)}>
        <Skeleton width="3/4" height={3} />
      </div>
    )}
  </>
);
