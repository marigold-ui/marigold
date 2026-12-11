import type { RefObject } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useEffectEvent } from '@react-aria/utils';

interface MeasureRowsOptions<E extends HTMLElement, R extends HTMLElement, M> {
  /** Whether real rows show that the next skeletons copy. */
  active: boolean;
  /** The skeleton count. Only that many rows are read. */
  count?: number;
  /**
   * Changes with the rows, so they are measured again. A change that keeps the
   * rows and their size, such as a selection, is skipped.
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

  const measure = useEffectEvent(() => {
    const element = ref.current;
    if (!count || !element) return;
    const rows = getRows(element, count);
    if (rows.length === 0) return;
    // A selection change rebuilds the collection too, but keeps the rows and
    // their size. Skip it, so a click doesn't pay for a measurement. Content
    // that changes in place at the same size keeps the last measurement.
    const { width, height } = element.getBoundingClientRect();
    const last = lastRef.current;
    if (
      last &&
      last.width === width &&
      last.height === height &&
      Object.is(last.layout, layout) &&
      sameRows(last.rows, rows)
    )
      return;
    lastRef.current = { rows, width, height, layout };

    const next = read(rows);
    setMeasured(prev => (same(prev, next) ? prev : next));
  });

  useEffect(() => {
    if (active) measure();
  }, [active, trigger, layout, count]);

  // One observer while real rows show. Its first report finds nothing new.
  // jsdom has no ResizeObserver.
  useEffect(() => {
    const element = ref.current;
    if (!active || !element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(element);
    return () => observer.disconnect();
  }, [active, ref]);

  return measured;
};
