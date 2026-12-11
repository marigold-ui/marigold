import type { ComponentProps, ReactElement, ReactNode } from 'react';
import {
  isValidElement,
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
import {
  getScrollParent,
  useObjectRef,
  useResizeObserver,
} from '@react-aria/utils';
import { cn, useClassNames } from '@marigold/system';
import { useActionBar } from '../ActionBar/useActionBar';
import { intlMessages } from '../intl/messages';
import type { Selection } from '../types';
import { flattenChildren } from '../utils/children.utils';
import { isEmptyCollection } from '../utils/skeleton.utils';
import { useDevWarning } from '../utils/useDevWarning';
import type { StickyEdge } from './Context';
import {
  type SkeletonShape,
  TableContext,
  TableSkeletonContext,
  TableSkeletonShapesContext,
  TableStickyContext,
  isSkeletonRowKey,
  noStickyColumns,
} from './Context';
import { TableBody, type TableBodyProps } from './TableBody';
import { TableCell } from './TableCell';
import { TableColumn } from './TableColumn';
import { renderDragPreview } from './TableDragPreview';
import { renderDropIndicator } from './TableDropIndicator';
import { TableEditableCell } from './TableEditableCell';
import { TableExpandableRows } from './TableExpandableRows';
import { TableFooter } from './TableFooter';
import {
  TableHeader,
  type TableHeaderProps,
  injectedColumnKeys,
} from './TableHeader';
import { TableRow } from './TableRow';

type RemovedProps = 'className' | 'style' | 'selectionBehavior' | 'render';

export interface TableProps extends Omit<RAC.TableProps, RemovedProps> {
  /**
   * Visual variant of the component. Which values exist is defined by the theme
   * and listed in the "Appearance" section of the component's documentation.
   */
  variant?: 'grid' | 'default' | 'muted' | (string & {});
  /**
   * Size of the component. Which values exist is defined by the theme and listed
   * in the "Appearance" section of the component's documentation.
   */
  size?: 'compact' | 'default' | 'spacious' | (string & {});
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
// Fragments are transparent to React Aria's collection, so flatten them too.
const findChild = <P,>(children: ReactNode, type: unknown) =>
  flattenChildren(children).find(
    (child): child is ReactElement<P> =>
      isValidElement(child) && child.type === type
  );

/**
 * How many columns the header holds, for the first render. The collection that
 * `TableElement` counts them from doesn't exist yet, and on the server it never
 * reaches a layout effect, so skeleton rows would be missing from the HTML.
 */
const headerColumnCount = (children: ReactNode) => {
  const header = findChild<TableHeaderProps>(children, TableHeader);
  // Columns from a `columns` render function are only known to the collection.
  if (!header || typeof header.props.children === 'function') return 0;

  const columns = flattenChildren(header.props.children);
  // A wrapper component hides its columns, so a count would come up short.
  // Wait for the collection instead of rendering rows with missing cells.
  return columns.every(
    child => isValidElement(child) && child.type === TableColumn
  )
    ? columns.length
    : 0;
};

const isRelative = (size: unknown) =>
  typeof size === 'string' && size.endsWith('%');

// Pixel sizes only: a number or a numeric string. `fr` and `%` return 0.
const staticSize = (size: unknown) => {
  if (typeof size === 'number') return size;
  if (typeof size === 'string' && /^\d+(\.\d+)?$/.test(size))
    return Number(size);
  return 0;
};

// The average keeps the table's total height, so nothing below it moves.
const average = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

const median = (values: number[]) =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

/** Fully rounded ends. Firefox reports `rounded-full` as `calc(infinity * 1px)`. */
const isPill = (style: CSSStyleDeclaration, height: number) =>
  /infinity/i.test(style.borderTopLeftRadius) ||
  parseFloat(style.borderTopLeftRadius) >= height / 2 - 0.5;

/**
 * The size of one line of content: a boxed element's own box, so a badge or
 * button keeps its padding and shape, or else the extent of the text.
 */
const contentBox = (content: HTMLElement) => {
  let el = content;
  // Descend through single wrappers, such as a Stack around one Text, and stop
  // at the first element with a box of its own.
  while (
    el.children.length === 1 &&
    !Array.from(el.childNodes).some(
      node => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()
    )
  ) {
    el = el.children[0] as HTMLElement;
    const style = getComputedStyle(el);
    if (/^inline-/.test(style.display)) {
      const { width, height } = el.getBoundingClientRect();
      return { width, height, rounded: isPill(style, height) };
    }
  }
  const range = document.createRange();
  range.selectNodeContents(el);
  return { width: range.getBoundingClientRect().width };
};

/**
 * Each column's median lines of text. A control, short of two lines, is one.
 * A one-line column also keeps the median size of its content.
 */
const measureShapes = (
  rows: HTMLTableRowElement[],
  columnCount: number,
  injected: number
) =>
  Array.from({ length: columnCount }, (_, index): SkeletonShape => {
    const contents = rows.map(row =>
      row.cells[injected + index]?.querySelector<HTMLElement>(
        '[data-cell-content]'
      )
    );
    const first = contents.find(Boolean);
    if (!first) return { lines: 1 };
    // A column's cells share their styles, so read them once.
    const style = getComputedStyle(first);
    const padding =
      parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
    const lineHeight = parseFloat(style.lineHeight);
    const lines = median(
      contents.map(content =>
        content
          ? Math.floor(
              (content.getBoundingClientRect().height - padding) / lineHeight +
                0.25
            )
          : 1
      )
    );
    // `line-height: normal` gives NaN.
    if (!Number.isFinite(lines) || lines <= 1) {
      const boxes = contents.flatMap(content =>
        content ? [contentBox(content)] : []
      );
      const width = median(boxes.map(box => box.width));
      if (!width) return { lines: 1 };
      const heights = boxes.flatMap(box => (box.height ? [box.height] : []));
      return {
        lines: 1,
        width: Math.round(width),
        // An element, not text, in most cells keeps its height and shape.
        ...(heights.length > boxes.length / 2 && {
          height: Math.round(median(heights)),
          rounded: boxes.filter(box => box.rounded).length > boxes.length / 2,
        }),
      };
    }
    return { lines };
  });

interface SkeletonMeasure {
  rowHeight?: number;
  shapes: readonly SkeletonShape[];
}

const sameShape = (a: SkeletonShape, b: SkeletonShape) =>
  a.lines === b.lines &&
  a.width === b.width &&
  a.height === b.height &&
  a.rounded === b.rounded;

const sameMeasure = (a: SkeletonMeasure, b: SkeletonMeasure) =>
  a.rowHeight === b.rowHeight &&
  a.shapes.length === b.shapes.length &&
  a.shapes.every((shape, index) => sameShape(shape, b.shapes[index]));

const notMeasured: SkeletonMeasure = { shapes: [] };

interface TableElementProps extends ComponentProps<'table'> {
  loading: boolean;
  onMinWidthChange: (width: number) => void;
  onSkeletonColumnCountChange: (count: number) => void;
  onShowsSkeletonsChange: (shows: boolean) => void;
  /** The body's `skeletonRowCount`. Only then are real rows measured, and only that many. */
  skeletonRowCount?: number;
}

/**
 * The `<table>` is the one Marigold element React Aria renders inside its own
 * providers, so it is where the column layout can be read.
 */
const TableElement = ({
  loading,
  onMinWidthChange,
  onSkeletonColumnCountChange,
  onShowsSkeletonsChange,
  skeletonRowCount,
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
  const collection = state?.collection;
  const columns = collection?.columns ?? [];
  const injected = columns.filter(column =>
    injectedColumnKeys.has(column.key)
  ).length;

  // Skeleton rows need the consumer's column count, which the collection has.
  // An empty collection reports nothing, so the header's count stays in use.
  const consumerColumnCount = columns.length - injected;
  useLayoutEffect(() => {
    if (loading && consumerColumnCount > 0)
      onSkeletonColumnCountChange(consumerColumnCount);
  }, [loading, consumerColumnCount, onSkeletonColumnCountChange]);

  const rows = collection?.rows ?? [];
  const showsSkeletons =
    rows.length > 0 && rows.every(row => isSkeletonRowKey(row.key));
  useLayoutEffect(() => {
    onShowsSkeletonsChange(showsSkeletons);
  }, [showsSkeletons, onShowsSkeletonsChange]);

  // The next skeleton rows match the real ones: their average height and each
  // column's line count, or for one line the content's size. Read after paint, since only the next load needs them.
  const tableRef = useObjectRef(props.ref);
  const [skeletonMeasure, setSkeletonMeasure] = useState(notMeasured);
  useEffect(() => {
    const table = tableRef.current;
    if (
      !skeletonRowCount ||
      showsSkeletons ||
      !table ||
      !collection?.rows.length
    )
      return;
    const measure = () => {
      const body = table.tBodies[0];
      if (!body) return;
      const domRows = Array.from(body.rows).slice(0, skeletonRowCount);
      const next = {
        rowHeight: average(
          domRows.map(row => row.getBoundingClientRect().height)
        ),
        shapes: measureShapes(domRows, consumerColumnCount, injected),
      };
      setSkeletonMeasure(prev => (sameMeasure(prev, next) ? prev : next));
    };
    measure();
    // A resize rewraps the text, so measure again. jsdom has no ResizeObserver.
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(table);
    return () => observer.disconnect();
  }, [
    collection,
    showsSkeletons,
    consumerColumnCount,
    injected,
    skeletonRowCount,
    tableRef,
  ]);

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
      <TableSkeletonShapesContext value={skeletonMeasure.shapes}>
        <table
          {...props}
          ref={tableRef}
          style={{
            ...props.style,
            // Read by the cells that scroll, to keep focus clear of the sticky ones.
            ...((stickyStart > 0 || stickyEnd > 0) && {
              '--table-sticky-start': `${stickyStart}px`,
              '--table-sticky-end': `${stickyEnd}px`,
            }),
            // Read by skeleton rows, so they keep the real rows' height.
            ...(skeletonMeasure.rowHeight && {
              '--skeleton-row-height': `${skeletonMeasure.rowHeight}px`,
            }),
          }}
          aria-busy={loading || undefined}
        />
      </TableSkeletonShapesContext>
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
  disabledBehavior,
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
  // Counted from the header once: only the first render, on the server too,
  // lacks the collection. A plain number skips re-renders when it's unchanged.
  const [skeletonRowCount, setSkeletonRowCount] = useState<number>();
  const [skeletonColumnCount, setSkeletonColumnCount] = useState(() =>
    loading ? headerColumnCount(props.children) : 0
  );
  // Measured once the collection exists. The first render, on the server too,
  // reads it from the body, so "select all" starts out disabled.
  const [showsSkeletons, setShowsSkeletons] = useState(() => {
    const body = findChild<TableBodyProps>(props.children, TableBody);
    return (
      loading && !!body?.props.skeletonRowCount && isEmptyCollection(body.props)
    );
  });

  const measure = useCallback(() => {
    const container = containerRef.current;
    if (!container || minTableWidth === undefined) return;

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

  const skeletonCtx = useMemo(
    () => ({
      loading,
      skeletonColumnCount,
      showsSkeletons,
      onSkeletonRowCountChange: setSkeletonRowCount,
    }),
    [loading, skeletonColumnCount, showsSkeletons]
  );

  const { selectedKeys, onSelectionChange, actionBarHeight, actionBarOverlay } =
    useActionBar({
      selectedKeys: selectedKeysProp as Selection | undefined,
      defaultSelectedKeys: defaultSelectedKeysProp as Selection | undefined,
      onSelectionChange: onSelectionChangeProp,
      actionBar,
    });

  // The table is always controlled here, so dropping a change keeps it out.
  // Covers select-all by keyboard, which the disabled checkbox doesn't, and
  // also keeps Escape from clearing a selection until the data has arrived.
  const handleSelectionChange = useCallback(
    (keys: Selection) => {
      if (!showsSkeletons) onSelectionChange(keys);
    },
    [showsSkeletons, onSelectionChange]
  );

  // A live region rendered with the table would be inserted with its text
  // already in it on mount, which screen readers skip. The shared announcer's
  // region exists ahead of time, so the first load is announced too.
  useEffect(() => {
    if (!loading) return;
    announce(stringFormatter.format('loadingMessage'), 'polite');
  }, [loading, stringFormatter]);

  return (
    <TableContext value={ctx}>
      <TableSkeletonContext value={skeletonCtx}>
        <div
          ref={containerRef}
          data-scrolls={scrolls || undefined}
          // Keeps the container filling its parent when the parent doesn't stretch.
          className={cn(
            'w-full',
            // `overflow-x-auto` is the fallback that keeps the table scrolling for
            // a theme that leaves `container` undefined. theme-rui's part sets it
            // too, so don't "clean up" the duplicate.
            scrolls && ['overflow-x-auto', classNames.container]
          )}
        >
          <ResizableTableContainer
            // Containment keeps the measured width from following the table (DST-1836).
            className="w-full [contain:inline-size]"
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
              onSelectionChange={handleSelectionChange}
              // With "selection" a disabled row stays focusable and actionable,
              // and a row can't opt back out, so skeleton rows need "all".
              disabledBehavior={showsSkeletons ? 'all' : disabledBehavior}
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
                  onSkeletonColumnCountChange={setSkeletonColumnCount}
                  onShowsSkeletonsChange={setShowsSkeletons}
                  skeletonRowCount={skeletonRowCount}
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
                    height: actionBarHeight
                      ? 'var(--actionbar-offset, 8px)'
                      : 0,
                  }}
                />
                {actionBarOverlay}
                {/* Cancels the bar's own height, then slides open to it, so the
                  content below moves smoothly instead of jumping. */}
                <div
                  aria-hidden
                  className={classNames.actionBarSpacer}
                  style={{
                    marginTop: -actionBarHeight,
                    height: actionBarHeight,
                  }}
                />
              </>
            )}
          </ResizableTableContainer>
        </div>
      </TableSkeletonContext>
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
