import type {
  CSSProperties,
  ComponentProps,
  ComponentType,
  ReactNode,
  RefObject,
} from 'react';
import type RAC from 'react-aria-components';
import { useLocalizedStringFormatter } from '@react-aria/i18n';
import { cn } from '@marigold/system';
import { Skeleton } from '../Skeleton/Skeleton';
import { intlMessages } from '../intl/messages';
import {
  average,
  isEmptyCollection,
  lineBox,
  skeletonCount,
  skeletonKey,
  skeletonsShown,
} from './skeleton.utils';
import { useAnnounceLoading } from './useAnnounceLoading';
import { useMeasureRows } from './useMeasureRows';

// Shared by the GridList-based lists, SelectList and ListView.

/** What the next skeleton items copy from the last real items. */
interface ListSkeletonMeasure {
  itemHeight?: number;
  description: boolean;
}

const notMeasured: ListSkeletonMeasure = { description: false };

const sameMeasure = (a: ListSkeletonMeasure, b: ListSkeletonMeasure) =>
  a.itemHeight === b.itemHeight && a.description === b.description;

// Only the first rows, without copying a long list's whole row list.
const firstRows = (list: HTMLElement, count: number) => {
  const rows: HTMLElement[] = [];
  for (const child of list.children) {
    if (rows.length === count) break;
    if (child.getAttribute('role') === 'row') rows.push(child as HTMLElement);
  }
  return rows;
};

const readMeasure = (rows: readonly HTMLElement[]): ListSkeletonMeasure => ({
  itemHeight: average(rows.map(row => row.getBoundingClientRect().height)),
  description:
    rows.filter(row => row.querySelector('[slot="description"]')).length >
    rows.length / 2,
});

interface ListSkeletonOptions<T> {
  loading?: boolean;
  /** The list's skeleton count prop. */
  count?: number;
  items?: Iterable<T>;
  children?: ReactNode | ((item: T) => ReactNode);
  /** The consumer's `render`, which keeps rendering the list while loading. */
  render?: RAC.GridListProps<T>['render'];
  listRef: RefObject<HTMLElement | null>;
}

export const useListSkeleton = <T,>({
  loading,
  count,
  items,
  children,
  render,
  listRef,
}: ListSkeletonOptions<T>) => {
  const shown = skeletonsShown(loading, count, { items, children });
  const showsSkeletons = shown > 0;
  const measureCount = skeletonCount(count);

  const measure = useMeasureRows(listRef, {
    // While real items show, which the next skeletons copy.
    active:
      measureCount > 0 &&
      !showsSkeletons &&
      !isEmptyCollection({ items, children }),
    count: measureCount,
    trigger: items ?? children,
    rows: firstRows,
    read: readMeasure,
    same: sameMeasure,
    initial: notMeasured,
  });

  useAnnounceLoading(loading);

  return {
    showsSkeletons,
    /** Spread on the GridList, after its own props. */
    gridListProps: {
      ...(loading && {
        // The grid drops `aria-busy` from its props, so it goes on the element.
        render: (
          domProps: ComponentProps<'div'>,
          renderProps: RAC.GridListRenderProps
        ) =>
          render ? (
            render({ ...domProps, 'aria-busy': true }, renderProps)
          ) : (
            <div {...domProps} aria-busy />
          ),
      }),
      ...(showsSkeletons && {
        items: undefined,
        // Nothing on a placeholder may act, even where disabled items stay actionable.
        disabledBehavior: 'all' as const,
      }),
    },
    /** Merge into the list's `className`: skeleton items keep the real items' height. */
    className: showsSkeletons
      ? '[&>[role=row]]:h-(--skeleton-item-height)'
      : undefined,
    /** Merge into the list's `style`, for the same reason. */
    style:
      showsSkeletons && measure.itemHeight
        ? ({
            '--skeleton-item-height': `${measure.itemHeight}px`,
          } as CSSProperties)
        : undefined,
    /** Spread on `<ListSkeletonItems>`, rendered while `showsSkeletons`. */
    itemsProps: { count: shown, description: measure.description },
  };
};

interface ListSkeletonItemsProps {
  /** The list's item component. */
  Item: ComponentType<{
    id: RAC.Key;
    textValue: string;
    disabled: boolean;
    children: ReactNode;
  }>;
  count: number;
  /** Whether the real items had a description to copy. */
  description: boolean;
  classNames: { label?: string; description?: string };
}

/** The skeleton items of a loading list. */
export const ListSkeletonItems = ({
  Item,
  count,
  description,
  classNames,
}: ListSkeletonItemsProps) => {
  // Names each placeholder, whose bars are hidden from screen readers.
  const textValue =
    useLocalizedStringFormatter(intlMessages).format('loadingMessage');
  return Array.from({ length: count }, (_, index) => (
    <Item
      key={skeletonKey(index)}
      id={skeletonKey(index)}
      textValue={textValue}
      disabled
    >
      {/* A label bar, and a shorter description bar when the real items had one. */}
      <div className={cn(classNames.label, lineBox)}>
        <Skeleton width="1/2" />
      </div>
      {description && (
        <div className={cn(classNames.description, lineBox)}>
          <Skeleton width="3/4" height={3} />
        </div>
      )}
    </Item>
  ));
};
