import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { DataListItemContext, useDataList, useDataListItem } from './Context';

// Item
// ---------------
export interface DataListItemProps {
  /**
   * One `<DataList.Label>` followed by one or more `<DataList.Value>`.
   */
  children?: ReactNode;
  /**
   * `total` sets the item apart as the result of the items above it, for
   * example the sum of a breakdown. Use it once, on the last item.
   */
  variant?: 'total';
}

/**
 * Checks the rendered pair, since the type system cannot see which components
 * a `ReactNode` holds. Reads the DOM so wrapped or conditional parts count as
 * what they render.
 */
const checkPair = (el: HTMLElement) => {
  const tags = Array.from(el.children, child => child.tagName);
  const problems: string[] = [];

  if (tags.some(tag => tag !== 'DT' && tag !== 'DD')) {
    problems.push(
      'it holds content other than <DataList.Label> and <DataList.Value>. Put that content inside the value'
    );
  }
  const labels = tags.filter(tag => tag === 'DT').length;
  if (labels === 0) problems.push('it has no <DataList.Label>');
  if (labels > 1) problems.push('it has more than one <DataList.Label>');
  if (!tags.includes('DD')) problems.push('it has no <DataList.Value>');
  if (labels === 1 && tags[0] !== 'DT') {
    problems.push('<DataList.Label> must come before <DataList.Value>');
  }

  return problems;
};

export const DataListItem = ({ children, variant }: DataListItemProps) => {
  const { classNames, orientation } = useDataList('DataList.Item');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (process.env.NODE_ENV === 'production' || !ref.current) return;
    const problems = checkPair(ref.current);
    if (problems.length) {
      console.error(
        `<DataList.Item>: ${problems.join('; ')}. Screen readers announce a ` +
          'label with its value only when each item is one label followed by its values.'
      );
    }
    if (variant === 'total' && ref.current.nextElementSibling) {
      console.error(
        '<DataList.Item>: variant="total" belongs on the last item of the list, ' +
          'because it reads as the result of the items above it.'
      );
    }
  });

  return (
    <DataListItemContext value={true}>
      <div
        ref={ref}
        className={classNames.item}
        data-orientation={orientation}
        data-variant={variant}
      >
        {children}
      </div>
    </DataListItemContext>
  );
};

// Label
// ---------------
export interface DataListLabelProps {
  /**
   * The label. Any inline content works, for example a colour marker before
   * the text. Headings are not allowed here.
   */
  children?: ReactNode;
}

export const DataListLabel = ({ children }: DataListLabelProps) => {
  const { classNames } = useDataListItem('DataList.Label');

  return <dt className={classNames.label}>{children}</dt>;
};

// Value
// ---------------
export interface DataListValueProps {
  /**
   * The value. Text, numbers, a `<Badge>`, a `<Link>` or anything else that
   * reads as the answer to the label.
   */
  children?: ReactNode;
}

export const DataListValue = ({ children }: DataListValueProps) => {
  const { classNames, orientation, alignValue } =
    useDataListItem('DataList.Value');

  return (
    <dd
      className={classNames.value}
      data-align-value={orientation === 'horizontal' ? alignValue : undefined}
    >
      {children}
    </dd>
  );
};
