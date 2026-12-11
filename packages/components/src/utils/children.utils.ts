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
 * Like `Children.toArray`, but also unwraps `<Fragment>`s, which `toArray`
 * keeps as one element, so their children would miss the type checks.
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
