import type { ComponentProps, ReactNode } from 'react';
import {
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type RAC from 'react-aria-components';
import {
  Table as RACTable,
  ResizableTableContainer,
  TableColumnResizeStateContext,
  TableStateContext,
} from 'react-aria-components/Table';
import { useLocalizedStringFormatter } from '@react-aria/i18n';
import { announce } from '@react-aria/live-announcer';
import { getScrollParent, useResizeObserver } from '@react-aria/utils';
import { cn, useClassNames } from '@marigold/system';
import { useActionBar } from '../ActionBar/useActionBar';
import { intlMessages } from '../intl/messages';
import type { Selection } from '../types';
import { useDevWarning } from '../utils/useDevWarning';
import type { TableSizes, TableVariants } from '../variants';
import type { StickyEdge } from './Context';
import { TableContext, TableStickyContext, noStickyColumns } from './Context';
import { TableBody } from './TableBody';
import { TableCell } from './TableCell';
import { TableColumn } from './TableColumn';
import { renderDragPreview } from './TableDragPreview';
import { renderDropIndicator } from './TableDropIndicator';
import { TableEditableCell } from './TableEditableCell';
import { TableExpandableRows } from './TableExpandableRows';
import { TableFooter } from './TableFooter';
import { TableHeader, injectedColumnKeys } from './TableHeader';
import { TableRow } from './TableRow';

type RemovedProps = 'className' | 'style' | 'selectionBehavior' | 'render';

export interface TableProps extends Omit<RAC.TableProps, RemovedProps> {
  /**
   * Visual variant of the component. Which values exist is defined by the theme
   * and listed in the "Appearance" section of the component's documentation.
   */
  variant?: keyof TableVariants | (string & {});
  /**
   * Size of the component. Which values exist is defined by the theme and listed
   * in the "Appearance" section of the component's documentation.
   */
  size?: keyof TableSizes | (string & {});
  /**
   * Controls how cell content overflows. Works best when columns have defined width props.
   * @default 'wrap'
   */
  overflow?: 'truncate' | 'wrap';
  /**
   * Controls whether text selection is allowed in cells.
   * @default false
   */
  allowTextSelection?: boolean;
  /**
   * Controls vertical alignment of cell content.
   * @default 'middle'
   */
  alignY?: 'top' | 'middle' | 'bottom' | 'baseline';
  /**
   * Whether the table's data is loading. Marks the table as busy and announces
   * the loading state to screen readers.
   * @default false
   */
  loading?: boolean;
  /**
   * Render function that receives the current selection and returns an ActionBar.
   * When provided, the Table manages selection wiring and ActionBar positioning automatically.
   */
  actionBar?: (selectedKeys: Selection) => ReactNode;
  /**
   * The `id` of the column that carries the hierarchy and shows the expand
   * control. Setting it enables expandable rows, which also changes the table's
   * role from `grid` to `treegrid`.
   */
  treeColumn?: RAC.TableProps['treeColumn'];
  /**
   * Which level of rows can be selected. Rows outside it show no checkbox and
   * are left out of select-all and range selection. Use `disabledKeys` for
   * rows that are selectable in principle but not right now. After select-all,
   * `onSelectionChange` receives `'all'`, which then means every row on the
   * selectable level, not every key. Once a row is deselected after that, the
   * selection lists only rendered rows, so the children of a collapsed group
   * drop out of it.
   * @default 'all'
   */
  selectableRows?: 'all' | 'top-level' | 'nested';
  /**
   * How far nested rows indent in the `treeColumn`. `aligned` lines the first
   * nested level up with its group's label, and deeper levels indent from
   * there. Use it when every top-level row is a group, otherwise a top-level
   * row without children reads as the previous group's last child.
   * @default 'default'
   */
  treeIndent?: 'default' | 'aligned';
  /**
   * The keys of the expanded rows (controlled).
   */
  expandedKeys?: RAC.TableProps['expandedKeys'];
  /**
   * The keys of the initially expanded rows (uncontrolled).
   */
  defaultExpandedKeys?: RAC.TableProps['defaultExpandedKeys'];
  /**
   * Handler that is called when rows are expanded or collapsed.
   */
  onExpandedChange?: RAC.TableProps['onExpandedChange'];
}

// Helper
// ---------------
const isRelative = (size: unknown) =>
  typeof size === 'string' && size.endsWith('%');

// Pixel sizes only: a number or a numeric string. `fr` and `%` return 0.
const staticSize = (size: unknown) => {
  if (typeof size === 'number') return size;
  if (typeof size === 'string' && /^\d+(\.\d+)?$/.test(size))
    return Number(size);
  return 0;
};

interface TableElementProps extends ComponentProps<'table'> {
  loading: boolean;
  onMinWidthChange: (width: number) => void;
}

/**
 * The `<table>` is the one Marigold element React Aria renders inside its own
 * providers, so it is where the column layout can be read.
 */
const TableElement = ({
  loading,
  onMinWidthChange,
  ...props
}: TableElementProps) => {
  const state = use(TableStateContext);
  const layout = use(TableColumnResizeStateContext);

  // Includes React Aria's 75px default and the selection and drag columns.
  // Percentage minimums resolve against the container's width, which this
  // value sets, so counting them would feed the width back into itself.
  // A static `defaultWidth` renders at that width, so it counts in full.
  const minWidth =
    state && layout
      ? state.collection.columns.reduce(
          (sum, column) =>
            isRelative(column.props.minWidth)
              ? sum
              : sum +
                Math.max(
                  layout.getColumnMinWidth(column.key),
                  staticSize(column.props.defaultWidth)
                ),
          0
        )
      : undefined;

  useLayoutEffect(() => {
    if (minWidth === undefined || !Number.isFinite(minWidth)) return;
    onMinWidthChange(minWidth);
  }, [minWidth, onMinWidthChange]);

  // Only the first consumer column sticks to the start, taking the injected
  // drag and selection columns with it, and only the last sticks to the end.
  const columns = state?.collection.columns ?? [];
  const injected = columns.filter(column =>
    injectedColumnKeys.has(column.key)
  ).length;
  const first = columns.at(injected);
  const last = columns.at(-1);
  const edges = columns.map((column, index): StickyEdge | undefined =>
    index <= injected && first?.props.sticky === 'start'
      ? 'start'
      : column === last && column.props.sticky === 'end'
        ? 'end'
        : undefined
  );

  // Keyed on the edges alone, so cells re-render only when those change.
  const edgesKey = edges.join();
  const stickyColumns = useMemo(
    () =>
      /\w/.test(edgesKey)
        ? edgesKey
            .split(',')
            .map(edge =>
              edge === 'start' || edge === 'end' ? edge : undefined
            )
        : noStickyColumns,
    [edgesKey]
  );

  const widthAt = (edge: StickyEdge) =>
    columns.reduce<number>(
      (sum, column, index) =>
        edges[index] === edge
          ? sum + (layout?.getColumnWidth(column.key) ?? 0)
          : sum,
      0
    );
  const stickyStart = widthAt('start');
  const stickyEnd = widthAt('end');

  // Named by position: the label is a render function by now.
  const ignored = columns.flatMap((column, index) =>
    column.props.sticky && !edges[index]
      ? [`column ${index - injected + 1}`]
      : []
  );

  useDevWarning(
    ignored.length > 0,
    ignored.length > 0
      ? `[Table] \`sticky="start"\` only applies to the first column and \`sticky="end"\` to the last. It is ignored on: ${ignored.join(', ')}.`
      : ''
  );

  return (
    <TableStickyContext value={stickyColumns}>
      <table
        {...props}
        style={{
          ...props.style,
          // Read by the cells that scroll, to keep focus clear of the sticky ones.
          ...((stickyStart > 0 || stickyEnd > 0) && {
            '--table-sticky-start': `${stickyStart}px`,
            '--table-sticky-end': `${stickyEnd}px`,
          }),
        }}
        aria-busy={loading || undefined}
      />
    </TableStickyContext>
  );
};

const TableRoot = ({
  variant,
  size,
  overflow = 'wrap',
  allowTextSelection = false,
  alignY = 'middle',
  loading = false,
  actionBar,
  treeColumn,
  selectableRows = 'all',
  treeIndent = 'default',
  selectedKeys: selectedKeysProp,
  defaultSelectedKeys: defaultSelectedKeysProp,
  onSelectionChange: onSelectionChangeProp,
  ...props
}: TableProps) => {
  const classNames = useClassNames({
    component: 'Table',
    variant,
    size,
  });
  const stringFormatter = useLocalizedStringFormatter(intlMessages);

  const [warnedMissingTextValue] = useState(() => new Set<string>());
  const [minTableWidth, setMinTableWidth] = useState<number>();
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);

  const measure = useCallback(() => {
    const container = containerRef.current;
    if (!container || minTableWidth === undefined) return;

    // What the reader sees of the table, without a scrollbar, for centring
    // the ActionBar while the table scrolls (DST-2067). Written here rather
    // than read with container query units: `container-type` contains this
    // box, which collapses a table in a `w-fit` parent to nothing.
    container.style.setProperty(
      '--table-visible-width',
      `${container.clientWidth}px`
    );

    // Only a `Scrollable` is left alone: it scrolls sideways and has a height
    // of its own for a sticky header to pin to. Reading `overflow-x` instead
    // would catch every vertical scroller too, because CSS computes it to
    // `auto` whenever `overflow-y` is not `visible`, and a `Dialog` or a
    // scrolling app shell would keep the overflow this guard exists to stop.
    // Only the nearest scroll parent is asked, so a vertical-only scroller
    // between the table and a `Scrollable` hides it and the table takes the
    // overflow itself. Contained either way, just not by the `Scrollable`.
    if (getScrollParent(container).hasAttribute('data-scrollable')) {
      setScrolls(false);
      return;
    }

    setScrolls(container.getBoundingClientRect().width < minTableWidth);
  }, [minTableWidth]);

  // Without a tree every row is top-level, so "nested" would leave nothing
  // selectable. Not a type error: the two props are often set at different times.
  useDevWarning(
    selectableRows === 'nested' && treeColumn == null,
    '[Table] `selectableRows="nested"` without a `treeColumn` leaves no row selectable, because every row is top-level. Set `treeColumn`, or use `selectableRows="all"`.'
  );

  useResizeObserver({ ref: containerRef, onResize: measure });
  useLayoutEffect(measure, [measure]);

  // Only rows outside the selectable level read `disabledKeys`. An inline array
  // is a new reference on every render, so keeping it out of the context
  // otherwise spares every row and cell a re-render.
  const rowDisabledKeys =
    selectableRows === 'all' ? undefined : props.disabledKeys;

  const ctx = useMemo(
    () => ({
      classNames,
      variant,
      size,
      overflow,
      allowTextSelection,
      alignY,
      treeColumn,
      selectableRows,
      disabledKeys: rowDisabledKeys,
      warnedMissingTextValue,
    }),
    [
      classNames,
      variant,
      size,
      overflow,
      allowTextSelection,
      alignY,
      treeColumn,
      selectableRows,
      rowDisabledKeys,
      warnedMissingTextValue,
    ]
  );

  const { selectedKeys, onSelectionChange, actionBarHeight, actionBarOverlay } =
    useActionBar({
      selectedKeys: selectedKeysProp,
      defaultSelectedKeys: defaultSelectedKeysProp,
      onSelectionChange: onSelectionChangeProp,
      actionBar,
    });

  // A live region rendered with the table would be inserted with its text
  // already in it on mount, which screen readers skip. The shared announcer's
  // region exists ahead of time, so the first load is announced too.
  useEffect(() => {
    if (!loading) return;
    announce(stringFormatter.format('loadingMessage'), 'polite');
  }, [loading, stringFormatter]);

  return (
    <TableContext value={ctx}>
      <div
        ref={containerRef}
        data-scrolls={scrolls || undefined}
        // Keeps the container filling its parent when the parent doesn't stretch.
        className={cn(
          'w-full',
          // `overflow-x-auto` is the fallback that keeps the table scrolling for
          // a theme that leaves `container` undefined. theme-rui's part sets it
          // too, so don't "clean up" the duplicate. `relative` keeps absolutely
          // positioned content, like a hidden column label, inside the scroll area.
          scrolls && ['relative overflow-x-auto', classNames.container]
        )}
      >
        <ResizableTableContainer
          // Containment keeps the measured width from following the table (DST-1836).
          className={cn(
            'w-full [contain:inline-size]',
            // Centres the bar in the visible width and keeps it there while the
            // columns scroll, instead of centring it on the whole table. Sticky
            // on both axes, so it stays a child of this box: its focus
            // clearance watches its parent, and vertical pinning needs a parent
            // as tall as the table (DST-2067).
            // Logical insets, so it centres the same way right to left. The
            // theme sets how far a bar as wide as the view stays in from the
            // edges, to keep its content clear of the scroll area's edge fade.
            scrolls && [
              '[&>[data-actionbar]]:mx-0',
              '[&>[data-actionbar]]:max-w-[calc(var(--table-visible-width)-2*var(--table-actionbar-inset,0px))]',
              '[&>[data-actionbar]]:start-[calc((var(--table-visible-width)-var(--actionbar-width,var(--table-visible-width)))/2)]',
            ]
          )}
          style={{ minWidth: minTableWidth }}
        >
          <RACTable
            // Its own stacking context, so the sticky header, footer and
            // columns order among themselves and never against the page.
            className={cn('group/table isolate', classNames.table)}
            treeColumn={treeColumn}
            selectionBehavior="toggle"
            selectedKeys={selectedKeys}
            defaultSelectedKeys={
              actionBar ? undefined : defaultSelectedKeysProp
            }
            onSelectionChange={onSelectionChange}
            render={domProps => (
              <TableElement
                // Only a virtualized table renders a `<div>`, and Marigold's never is.
                {...(domProps as ComponentProps<'table'>)}
                // The theme owns the indent, so it only learns which one applies.
                data-tree-indent={
                  treeIndent === 'default' ? undefined : treeIndent
                }
                loading={loading}
                onMinWidthChange={setMinTableWidth}
              />
            )}
            {...props}
          />
          {actionBar && (
            <>
              {/* Gap between the last row and the bar. */}
              <div
                aria-hidden
                className={classNames.actionBarSpacer}
                style={{
                  height: actionBarHeight ? 'var(--actionbar-offset, 8px)' : 0,
                }}
              />
              {actionBarOverlay}
              {/* Cancels the bar's own height, then slides open to it, so the
                  content below moves smoothly instead of jumping. */}
              <div
                aria-hidden
                className={classNames.actionBarSpacer}
                style={{ marginTop: -actionBarHeight, height: actionBarHeight }}
              />
            </>
          )}
        </ResizableTableContainer>
      </div>
    </TableContext>
  );
};

const Table = Object.assign(TableRoot, {
  Header: TableHeader,
  Column: TableColumn,
  Body: TableBody,
  Row: TableRow,
  ExpandableRows: TableExpandableRows,
  Cell: TableCell,
  EditableCell: TableEditableCell,
  Footer: TableFooter,

  // Drag and Drop
  renderDropIndicator: renderDropIndicator,
  renderDragPreview: renderDragPreview,
});

export { Table };

// Export types
// ---------------
export type { TableHeaderProps } from './TableHeader';
export type { TableColumnProps } from './TableColumn';
export type { TableBodyProps } from './TableBody';
export type { TableRowProps } from './TableRow';
export type { TableExpandableRowsProps } from './TableExpandableRows';
export type { TableCellProps } from './TableCell';
export type { TableDropIndicatorProps } from './TableDropIndicator';
export type { TableDragPreviewProps } from './TableDragPreview';
export type { TableEditableCellProps } from './TableEditableCell';
export type { TableFooterProps } from './TableFooter';
