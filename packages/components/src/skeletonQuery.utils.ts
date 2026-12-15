/**
 * Finds the rendered skeletons for story tests. Placeholders are aria-hidden,
 * so role queries can't reach them. The pulse tells them apart from other
 * hidden boxes, and it is there whether or not `width` is set.
 */
export const skeletonsIn = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll<HTMLElement>(
      'div[aria-hidden="true"][class*="animate-pulse"]'
    )
  );
