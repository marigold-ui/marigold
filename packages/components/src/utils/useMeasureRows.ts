import type { RefObject } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useEffectEvent, useResizeObserver } from '@react-aria/utils';

interface MeasureRowsOptions<E extends HTMLElement, R extends HTMLElement, M> {
  /** Whether real rows show that the next skeletons copy. */
  active: boolean;
  /** The skeleton count. Only that many rows are read. */
  count?: number;
  /**
   * Changes with the rows, so they are measured again. A change that keeps the
   * rows, such as a selection, is skipped without reading the layout.
   */
  trigger: unknown;
  /**
   * Anything else `read` depends on, such as the column layout. A change
   * measures again even when the rows stayed. Compared with `Object.is`.
   */
  layout?: unknown;
  /** The first `count` rows inside the measured element. */
  rows: (element: E, count: number) => readonly R[];
  /** What the next skeletons copy from the rows. */
  read: (rows: readonly R[]) => M;
  /** Keeps the previous result, and its identity, when nothing changed. */
  same: (a: M, b: M) => boolean;
  initial: M;
}

interface Measured<R> {
  rows: readonly R[];
  width: number;
  height: number;
  layout: unknown;
}

const sameRows = <R>(a: readonly R[], b: readonly R[]) =>
  a.length === b.length && a.every((row, index) => row === b[index]);

/**
 * Measures the real rows for the next skeletons. Read after paint, since only
 * the next load needs it, and again after a resize, which rewraps the text.
 * Shared by Table and the GridList-based lists.
 */
export const useMeasureRows = <E extends HTMLElement, R extends HTMLElement, M>(
  ref: RefObject<E | null>,
  {
    active,
    count,
    trigger,
    layout,
    rows: getRows,
    read,
    same,
    initial,
  }: MeasureRowsOptions<E, R, M>
) => {
  const [measured, setMeasured] = useState(initial);
  const lastRef = useRef<Measured<R>>(null);

  // Plain, not an effect event: `useResizeObserver` keeps its own latest copy.
  const measure = (afterRender: boolean) => {
    const element = ref.current;
    if (!count || !element) return;
    const rows = getRows(element, count);
    if (rows.length === 0) return;
    const last = lastRef.current;
    const sameContent =
      !!last && Object.is(last.layout, layout) && sameRows(last.rows, rows);
    // A selection rebuilds the collection but keeps the rows. Skip it before
    // reading the size, which would force a layout. A resize reports itself.
    if (sameContent && afterRender) return;
    // In the observer's callback the layout is done, so this read is free.
    // Content that changes in place at the same size keeps the last measurement.
    const { width, height } = element.getBoundingClientRect();
    if (sameContent && last.width === width && last.height === height) return;
    lastRef.current = { rows, width, height, layout };

    const next = read(rows);
    setMeasured(prev => (same(prev, next) ? prev : next));
  };
  const measureAfterRender = useEffectEvent(() => measure(true));

  useEffect(() => {
    if (active) measureAfterRender();
  }, [active, trigger, layout, count]);

  // One observer while real rows show: it subscribes again when the ref
  // changes. Its first report catches a resize from while it was off.
  useResizeObserver({
    ref: active ? ref : undefined,
    onResize: () => measure(false),
  });

  return measured;
};
