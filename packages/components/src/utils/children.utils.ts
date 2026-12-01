import type { ReactNode } from 'react';
import { Children, Fragment, isValidElement } from 'react';

export const splitChildren = (children: ReactNode, at?: number) => {
  const childArray = Children.toArray(children);

  if (at === undefined) {
    return [childArray, []];
  }

  return [childArray.slice(0, at), childArray.slice(at)];
};

/**
 * Flatten children like `Children.toArray`, but additionally unwrap
 * `<Fragment>`s: `toArray` treats a fragment as a single opaque element, so
 * nav items wrapped in one (e.g. returned from a helper as `<>…</>`) would
 * silently fall through the type guards and vanish from the collection.
 */
export const flattenChildren = (children: ReactNode): ReactNode[] => {
  const result: ReactNode[] = [];
  for (const child of Children.toArray(children)) {
    if (isValidElement(child) && child.type === Fragment) {
      result.push(
        ...flattenChildren((child.props as { children?: ReactNode }).children)
      );
    } else {
      result.push(child);
    }
  }
  return result;
};
