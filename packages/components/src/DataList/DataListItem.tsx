import { useRef } from 'react';
import type { ReactNode } from 'react';
import { DataListItemContext, useDataList, useDataListItem } from './Context';
import { useItemCheck } from './useItemCheck';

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

export const DataListItem = ({ children, variant }: DataListItemProps) => {
  const { classNames, orientation } = useDataList('DataList.Item');
  const ref = useRef<HTMLDivElement>(null);

  useItemCheck(ref, variant);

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
