import type { ComponentProps, MouseEvent } from 'react';
import { use } from 'react';
import type RAC from 'react-aria-components';
import { Button } from 'react-aria-components/Button';
import { Collection } from 'react-aria-components/Collection';
import {
  Cell,
  Row,
  TableStateContext,
  useTableOptions,
} from 'react-aria-components/Table';
import { cn, useClassNames } from '@marigold/system';
import { Checkbox } from '../Checkbox/Checkbox';
import { GripVertical } from '../icons/GripVertical';
import { verticalAlign } from '../utils/styleProps';
import type { TableSizes, TableVariants } from '../variants';
import { TableRowLevelContext, useTableContext } from './Context';
import type { TableContextProps } from './Context';
import { renderStickyCell } from './TableStickyCell';

type RemovedProps = 'className' | 'style';

// One line of the cell's text tall, so `alignY` centers the 16px control on the
// neighbouring text's first or last line instead of flushing it to the cell's
// edge. The zero-width strut gives the box a text baseline for `baseline`.
// `String.raw` so the class Tailwind scans is the one that renders.
const lineBox = String.raw`flex h-lh items-center before:content-['\200b']`;

export interface TableRowProps<T extends object = object> extends Omit<
  RAC.RowProps<T>,
  RemovedProps | 'hasChildItems' | 'isDisabled'
> {
  /**
   * Visual variant of the component. Which values exist is defined by the theme
   * and listed in the "Appearance" section of the component's documentation.
   */
  variant?: keyof TableVariants | (string & {});
  /**
   * Size of the component. Which values exist is defined by the theme and listed
   * in the "Appearance" section of the component's documentation.
   */
  size?: keyof TableSizes | (string & {});
  /**
   * Whether the row can be expanded even though its nested rows are not there
   * yet. Only needed when they are fetched on demand: without it the row gets no
   * expand control, so there is nothing to trigger the fetch. Statically nested
   * rows and `Table.ExpandableRows` are detected automatically.
   */
  expandable?: boolean;
  /**
   * If `true`, the row is disabled. What that blocks follows the table's
   * `disabledBehavior`.
   * @default false
   */
  disabled?: boolean;
  /**
   * @deprecated Use `disabled` instead.
   */
  isDisabled?: boolean;
}

// RAC's selection checkbox only toggles, so extend on Shift like a row click (adobe/react-spectrum#8662).
const SelectionCheckbox = ({ cellKey }: { cellKey?: RAC.Key }) => {
  const state = use(TableStateContext);

  const rangeTarget = (e: MouseEvent) => {
    const manager = state?.selectionManager;
    const rowKey =
      cellKey == null ? null : state?.collection.getItem(cellKey)?.parentKey;
    if (!e.shiftKey || !manager || rowKey == null) return null;
    // After select-all, extending would collapse the selection to one row.
    if (manager.selectionMode !== 'multiple' || manager.isSelectAll)
      return null;
    return manager.canSelectItem(rowKey) ? { manager, rowKey } : null;
  };

  return (
    <div
      className={lineBox}
      // Keeps the checkbox's own press, which would toggle, from starting.
      onPointerDownCapture={e => {
        if (rangeTarget(e)) e.stopPropagation();
      }}
      // That press also kept Shift from extending the page's text selection.
      onMouseDownCapture={e => {
        if (rangeTarget(e)) e.preventDefault();
      }}
      onClickCapture={e => {
        // `detail` is 0 for a keyboard click, which keeps toggling.
        const target = e.detail === 0 ? null : rangeTarget(e);
        if (!target) return;
        const { manager, rowKey } = target;
        e.preventDefault();
        e.stopPropagation();
        manager.extendSelection(rowKey);
        // Like a row click, so Shift+arrows continue from this row.
        manager.setFocused(true);
        manager.setFocusedKey(rowKey);
      }}
    >
      <Checkbox slot="selection" />
    </div>
  );
};

const isSelectableLevel = (
  selectableRows: TableContextProps['selectableRows'],
  level: number
) => {
  if (selectableRows === 'top-level') return level === 1;
  if (selectableRows === 'nested') return level > 1;
  return true;
};

const TableRow = <T extends object>({
  id,
  columns,
  children,
  variant: variantProp,
  size: sizeProp,
  expandable,
  render,
  disabled: disabledProp,
  isDisabled,
  ...otherProps
}: TableRowProps<T>) => {
  const disabled = disabledProp ?? isDisabled;
  let { selectionBehavior, allowsDragging } = useTableOptions();
  const context = useTableContext();
  const level = use(TableRowLevelContext);

  // A row outside the selectable level is unselectable by structure, not by
  // state. React Stately's per-row `disabledBehavior: 'selection'` keeps it
  // focusable and actionable whatever the table's own `disabledBehavior` is,
  // unless the consumer disabled it as well.
  const selectableLevel = isSelectableLevel(context.selectableRows, level);
  // Only read for rows outside the level, so tables without `selectableRows`
  // never build the Set.
  const consumerDisabled = () =>
    !!disabled ||
    (id != null &&
      context.disabledKeys != null &&
      new Set(context.disabledKeys).has(id));
  const levelProps = selectableLevel
    ? {}
    : {
        isDisabled: true,
        ...(!consumerDisabled() && { disabledBehavior: 'selection' }),
      };

  // RAC reads `hasChildItems` for the control and the data attributes;
  // react-aria's `useTableRow` reads `hasChildRows` for `aria-expanded`. Setting
  // one leaves the other half missing, so write both until upstream unifies
  // them. `hasChildRows` isn't in RAC's `RowProps`, but row props reach the
  // collection node, which is where `useTableRow` looks.
  const expandableProps = {
    hasChildItems: expandable,
    hasChildRows: expandable,
  };
  const classNames = useClassNames({
    component: 'Table',
    variant: variantProp ?? context.variant,
    size: sizeProp ?? context.size,
  });
  // The injected cells follow the table's `alignY` like `TableCell` does.
  const cellClassName = cn(
    classNames.cell,
    verticalAlign[context.alignY ?? 'middle']
  );

  return (
    <Row
      id={id}
      className={cn('group/row', classNames.row)}
      {...expandableProps}
      {...otherProps}
      isDisabled={disabled}
      {...levelProps}
      // React Aria marks every row `aria-selected` once selection is on, which
      // tells assistive technology the row is selectable. A row outside the
      // selectable level never is, so it carries no selection state at all.
      // A consumer's own `render` still gets the props, minus that attribute.
      render={
        selectableLevel
          ? render
          : (domProps, renderProps) => {
              const props = { ...domProps, 'aria-selected': undefined };
              return render ? (
                render(props, renderProps)
              ) : (
                <tr {...(props as ComponentProps<'tr'>)} />
              );
            }
      }
    >
      {allowsDragging && (
        <Cell className={cellClassName} render={renderStickyCell}>
          <div className={lineBox}>
            <Button
              slot="drag"
              className={cn(
                'grid size-full place-items-center',
                classNames.dragHandle
              )}
            >
              <GripVertical />
            </Button>
          </div>
        </Cell>
      )}
      {selectionBehavior === 'toggle' && (
        <Cell className={cellClassName} render={renderStickyCell}>
          {({ id }) =>
            // The cell stays, so the columns stay aligned.
            selectableLevel ? <SelectionCheckbox cellKey={id} /> : null
          }
        </Cell>
      )}
      <TableRowLevelContext value={level + 1}>
        <Collection items={columns}>{children}</Collection>
      </TableRowLevelContext>
    </Row>
  );
};

export { TableRow };
