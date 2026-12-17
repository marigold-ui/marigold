import type { RefObject } from 'react';
import { useMeasureRows } from '../utils/useMeasureRows';
import type { SkeletonShape } from './Context';

// The average keeps the table's total height, so nothing below it moves.
const average = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

const median = (values: number[]) =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

const verticalPadding = (style: CSSStyleDeclaration) =>
  parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);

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
 * The height left for content in a row of the average height: the cells'
 * average height inside their padding. Rows differ only in their content, so
 * a skeleton row of that height has this much room.
 */
const contentRoom = (
  rows: readonly HTMLTableRowElement[],
  injected: number
) => {
  const cells = rows.flatMap(row => row.cells[injected] ?? []);
  if (cells.length === 0) return 0;
  // One column will do: a row's cells share height and vertical padding.
  const padding = verticalPadding(getComputedStyle(cells[0]));
  // `clientHeight` leaves out the row's border.
  return average(cells.map(cell => cell.clientHeight)) - padding;
};

/**
 * Each column's median lines of text, capped at as many as fit a skeleton row
 * of the average height. A control, short of two lines, is one. A one-line
 * column also keeps the median size of its content.
 */
const measureShapes = (
  rows: readonly HTMLTableRowElement[],
  columnCount: number,
  injected: number
) => {
  const room = contentRoom(rows, injected);
  return Array.from({ length: columnCount }, (_, index): SkeletonShape => {
    const contents = rows.map(row =>
      row.cells[injected + index]?.querySelector<HTMLElement>(
        '[data-cell-content]'
      )
    );
    const first = contents.find(Boolean);
    if (!first) return { lines: 1 };
    // A column's cells share their styles, so read them once.
    const style = getComputedStyle(first);
    const padding = verticalPadding(style);
    const lineHeight = parseFloat(style.lineHeight);
    const counts = contents.map(content =>
      content
        ? Math.floor(
            (content.getBoundingClientRect().height - padding) / lineHeight +
              0.25
          )
        : 1
    );
    // A bar is one line tall. Half a pixel absorbs the rounded `clientHeight`.
    const lines = Math.min(
      median(counts),
      Math.floor((room + 0.5) / lineHeight)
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
};

export interface SkeletonMeasure {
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

// Only the first rows, without copying a long table's whole row list.
const firstBodyRows = (table: HTMLTableElement, count: number) => {
  const body = table.tBodies[0];
  if (!body) return [];
  return Array.from(
    { length: Math.min(count, body.rows.length) },
    (_, index) => body.rows[index]
  );
};

interface UseSkeletonMeasureOptions {
  /** The body's `skeletonRowCount`. Only then are real rows measured, and only that many. */
  skeletonRowCount?: number;
  /** Changes with the rows, so they are measured again. */
  collection: unknown;
  hasRows: boolean;
  /**
   * Skeleton rows exist only while loading. Checked as well as `showsSkeletons`,
   * which the body reports a commit after the rows change.
   */
  loading: boolean;
  showsSkeletons: boolean;
  consumerColumnCount: number;
  /** How many selection and drag columns come before the consumer's. */
  injected: number;
}

/**
 * The next skeleton rows match the real ones: their average height and each
 * column's line count, or for one line the content's size.
 */
export const useSkeletonMeasure = (
  tableRef: RefObject<HTMLTableElement | null>,
  {
    skeletonRowCount,
    collection,
    hasRows,
    loading,
    showsSkeletons,
    consumerColumnCount,
    injected,
  }: UseSkeletonMeasureOptions
) =>
  useMeasureRows(tableRef, {
    active: !!skeletonRowCount && !loading && !showsSkeletons && hasRows,
    count: skeletonRowCount,
    trigger: collection,
    // The same rows read differently once the columns change.
    layout: `${consumerColumnCount}/${injected}`,
    rows: firstBodyRows,
    read: rows => ({
      rowHeight: average(rows.map(row => row.getBoundingClientRect().height)),
      shapes: measureShapes(rows, consumerColumnCount, injected),
    }),
    same: sameMeasure,
    initial: notMeasured,
  });
