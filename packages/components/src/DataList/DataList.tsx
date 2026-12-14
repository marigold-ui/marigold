import type { ReactNode, Ref } from 'react';
import { useClassNames } from '@marigold/system';
import type { AriaLabelingProps } from '@marigold/types';
import { DataListContext } from './Context';
import { DataListItem, DataListLabel, DataListValue } from './DataListItem';

// Props
// ---------------
export interface DataListProps extends AriaLabelingProps {
  /**
   * The `<DataList.Item>`s of the list.
   */
  children?: ReactNode;
  /**
   * Where the label sits. `horizontal` puts it beside the value, `vertical`
   * above it, with the items laid out in as many columns as fit.
   * @default horizontal
   */
  orientation?: 'horizontal' | 'vertical';
  /**
   * How values line up in a `horizontal` list. `right` pushes them to the end
   * of the row, `left` starts them right after the label column. Has no effect
   * on a `vertical` list.
   * @default right
   */
  alignValue?: 'right' | 'left';
  /**
   * Size of the values. `large` makes them key figures, for example a row of
   * KPIs in a vertical list. Labels keep their size.
   * @default default
   */
  size?: 'default' | 'large' | (string & {});
  /** Ref to the `<dl>` element. */
  ref?: Ref<HTMLDListElement>;
}

// Group
// ---------------
export interface DataListGroupProps {
  /**
   * Several `<DataList>`s, and the headings or other content between them.
   * Every child spans the full width.
   */
  children?: ReactNode;
}

/**
 * Lines up the label columns of the `horizontal` lists inside it. Layout only:
 * write the headings between the lists yourself.
 */
const DataListGroup = ({ children }: DataListGroupProps) => {
  const classNames = useClassNames({ component: 'DataList' });

  return <div className={classNames.group}>{children}</div>;
};

// Component
// ---------------
const DataListBase = ({
  children,
  orientation = 'horizontal',
  alignValue = 'right',
  size,
  ref,
  ...props
}: DataListProps) => {
  const classNames = useClassNames({ component: 'DataList', size });

  return (
    <DataListContext value={{ classNames, orientation, alignValue }}>
      <dl
        {...props}
        ref={ref}
        className={classNames.container}
        data-orientation={orientation}
      >
        {children}
      </dl>
    </DataListContext>
  );
};

export const DataList = Object.assign(DataListBase, {
  Item: DataListItem,
  Label: DataListLabel,
  Value: DataListValue,
  Group: DataListGroup,
});
