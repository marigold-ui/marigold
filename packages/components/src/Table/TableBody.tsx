import { type CSSProperties, Children, use, useLayoutEffect } from 'react';
import type RAC from 'react-aria-components';
import { TableBody as RACTableBody } from 'react-aria-components/Table';
import { cn } from '@marigold/system';
import { Skeleton } from '../Skeleton/Skeleton';
import {
  TableSkeletonShapesContext,
  skeletonRowKey,
  useTableContext,
  useTableSkeletonContext,
} from './Context';
import { TableCell } from './TableCell';
import { TableRow, lineBox } from './TableRow';

type RemovedProps = 'className' | 'style' | 'renderEmptyState';

export interface TableBodyProps<T extends object = object> extends Omit<
  RAC.TableBodyProps<T>,
  RemovedProps
> {
  /**
   * Render function called when the table body has no items to display.
   */
  emptyState?: RAC.TableBodyProps<T>['renderEmptyState'];
  /**
   * Number of skeleton rows to show while the table is `loading` and the body
   * has no rows yet, for the first load. Each row holds a skeleton per column
   * and none of them can be selected. Before the first load a cell holds one
   * line, after that as many lines as its column's real cells had, and a row
   * is as tall as the real rows were on average. A column of one line also
   * keeps the size of its content, so a badge stays a short pill.
   * Without it, a loading table with no rows shows its `emptyState`.
   */
  skeletonRowCount?: number;
}

export const isEmptyBody = <T extends object>({
  items,
  children,
}: Pick<TableBodyProps<T>, 'items' | 'children'>) => {
  // Checks for a first item instead of copying every row.
  if (items) return !!items[Symbol.iterator]().next().done;
  // A render function without `items` has nothing to render.
  if (typeof children === 'function') return true;
  // Unlike `Children.count`, drops `false` and `null` from `{loaded && rows}`.
  return Children.toArray(children).length === 0;
};

// One line box per bar, so stacked bars are spaced like the text. The last of
// several ends shorter, like a paragraph.
const SkeletonLines = ({ column }: { column: number }) => {
  const {
    lines: count = 1,
    width,
    height,
    rounded,
  } = use(TableSkeletonShapesContext)[column] ?? {};
  // One line of measured content keeps its size, so a badge stays a short pill.
  if (count === 1 && width) {
    return (
      <div className={lineBox}>
        <div
          className={cn(
            'h-4 w-(--skeleton-width) max-w-full shrink-0',
            height && 'h-(--skeleton-height)',
            // Follows an aligned cell, as the content did.
            '[[data-cell-content].text-center_&]:mx-auto [[data-cell-content].text-right_&]:ml-auto'
          )}
          style={
            {
              '--skeleton-width': `${width}px`,
              ...(height && { '--skeleton-height': `${height}px` }),
            } as CSSProperties
          }
        >
          <Skeleton
            width="full"
            height="full"
            variant={rounded ? 'rounded' : undefined}
          />
        </div>
      </div>
    );
  }
  return Array.from({ length: count }, (_, line) => (
    <div key={line} className={lineBox}>
      <Skeleton width={line > 0 && line === count - 1 ? '2/3' : 'full'} />
    </div>
  ));
};

const TableBody = <T extends object = object>({
  emptyState,
  skeletonRowCount,
  ...props
}: TableBodyProps<T>) => {
  const { classNames } = useTableContext();
  const { loading, skeletonColumnCount, onSkeletonRowCountChange } =
    useTableSkeletonContext();

  // The table measures the real rows for the next skeleton rows, if any.
  useLayoutEffect(() => {
    onSkeletonRowCountChange(skeletonRowCount);
    return () => onSkeletonRowCountChange(undefined);
  }, [skeletonRowCount, onSkeletonRowCountChange]);

  if (loading && skeletonRowCount && isEmptyBody(props)) {
    const { items: _items, children: _children, ...bodyProps } = props;
    return (
      // No `emptyState`: the body isn't empty, it is still loading.
      <RACTableBody
        {...bodyProps}
        // Table sets the variable once it has measured real rows.
        className={cn('[&>tr]:h-(--skeleton-row-height)', classNames.body)}
      >
        {/* Without static header columns, they're known after the first pass. */}
        {skeletonColumnCount > 0 &&
          Array.from({ length: skeletonRowCount }, (_, index) => (
            <TableRow key={index} id={skeletonRowKey(index)} isDisabled>
              {/* Cells take their column's alignment like any other cell. */}
              {Array.from({ length: skeletonColumnCount }, (_, column) => (
                // A row header needs text for type-to-select, and there is none yet.
                <TableCell key={column} textValue="">
                  <SkeletonLines column={column} />
                </TableCell>
              ))}
            </TableRow>
          ))}
      </RACTableBody>
    );
  }

  return (
    <RACTableBody
      {...props}
      className={cn(classNames.body)}
      renderEmptyState={emptyState}
    />
  );
};

export { TableBody };
