/**
 * Finds the rendered skeletons for story tests. Placeholders are aria-hidden,
 * so role queries can't reach them. Each one carries its own `--width`, which
 * nothing else sets. Browser-only: reads inline styles.
 */
export const skeletonsIn = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>('[aria-hidden="true"]')).filter(
    el => el.style.getPropertyValue('--width') !== ''
  );
