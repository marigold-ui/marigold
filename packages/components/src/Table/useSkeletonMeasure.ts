import type { RefObject } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useEffectEvent } from '@react-aria/utils';
import type { SkeletonShape } from './Context';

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

interface UseSkeletonMeasureOptions {
  /** The body's `skeletonRowCount`. Only then are real rows measured, and only that many. */
  skeletonRowCount?: number;
  /** Changes with the rows, so they are measured again. A selection change also changes it, and keeps the rows, so it is skipped. */
  collection: unknown;
  /** Whether real rows exist to measure. */
  hasRows: boolean;
  showsSkeletons: boolean;
  consumerColumnCount: number;
  /** How many selection and drag columns come before the consumer's. */
  injected: number;
}

interface Measured {
  rows: readonly HTMLTableRowElement[];
  width: number;
  height: number;
  consumerColumnCount: number;
  injected: number;
}

const sameRows = (
  a: readonly HTMLTableRowElement[],
  b: readonly HTMLTableRowElement[]
) => a.length === b.length && a.every((row, index) => row === b[index]);

/**
 * The next skeleton rows match the real ones: their average height and each
 * column's line count, or for one line the content's size. Read after paint,
 * since only the next load needs them.
 */
export const useSkeletonMeasure = (
  tableRef: RefObject<HTMLTableElement | null>,
  {
    skeletonRowCount,
    collection,
    hasRows,
    showsSkeletons,
    consumerColumnCount,
    injected,
  }: UseSkeletonMeasureOptions
) => {
  const [skeletonMeasure, setSkeletonMeasure] = useState(notMeasured);
  const lastMeasureRef = useRef<Measured>(null);
  const active = !!skeletonRowCount && !showsSkeletons && hasRows;

  const measure = useEffectEvent(() => {
    const body = tableRef.current?.tBodies[0];
    if (!skeletonRowCount || !body) return;
    // Only the first rows, without copying a long table's whole row list.
    const rows = Array.from(
      { length: Math.min(skeletonRowCount, body.rows.length) },
      (_, index) => body.rows[index]
    );
    const { width, height } = body.getBoundingClientRect();
    // A selection change rebuilds the collection too, but keeps the rows and
    // their size. Skip it, so a click doesn't pay for a measurement.
    const last = lastMeasureRef.current;
    if (
      last &&
      last.width === width &&
      last.height === height &&
      last.consumerColumnCount === consumerColumnCount &&
      last.injected === injected &&
      sameRows(last.rows, rows)
    )
      return;
    lastMeasureRef.current = {
      rows,
      width,
      height,
      consumerColumnCount,
      injected,
    };

    const next = {
      rowHeight: average(rows.map(row => row.getBoundingClientRect().height)),
      shapes: measureShapes(rows, consumerColumnCount, injected),
    };
    setSkeletonMeasure(prev => (sameMeasure(prev, next) ? prev : next));
  });

  useEffect(() => {
    if (active) measure();
  }, [active, collection, consumerColumnCount, injected, skeletonRowCount]);

  // A resize rewraps the text, so measure again. One observer while real rows
  // show. Its first report finds nothing new. jsdom has no ResizeObserver.
  useEffect(() => {
    const table = tableRef.current;
    if (!active || !table || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(table);
    return () => observer.disconnect();
  }, [active, tableRef]);

  return skeletonMeasure;
};
