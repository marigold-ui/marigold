import type { ReactNode, Ref } from 'react';
import { useCallback, useMemo } from 'react';
import type RAC from 'react-aria-components';
import { GridList as RACGridList } from 'react-aria-components/GridList';
import { useObjectRef } from '@react-aria/utils';
import type { Selection, SelectionMode } from '@react-types/shared';
import { cn, useClassNames } from '@marigold/system';
import { SelectAllHeader, useSelectableKeys } from '../utils/SelectAll';
import { useLiftedSelection } from '../utils/useLiftedSelection';
import {
  ListSkeletonContent,
  skeletonItemKey,
  useListSkeleton,
} from '../utils/useListSkeleton';
import { ListViewContext } from './Context';
import { ListViewItem } from './ListViewItem';

// A collection view, not a form field: selection is view state the consumer
// reads and commits. Never name/form/validate — that is SelectList's job.
type RemovedProps =
  | 'className'
  | 'style'
  | 'selectionMode'
  | 'selectionBehavior'
  | 'dragAndDropHooks'
  | 'renderEmptyState'
  | 'orientation'
  | 'layout';

export interface ListViewProps<T extends object = object> extends Omit<
  RAC.GridListProps<T>,
  RemovedProps
> {
  /**
   * Visual variant of the list. `default` draws no outer frame, divider lines
   * only — the container around it owns the surface.
   * @default 'default'
   */
  variant?: 'default' | (string & {});
  /**
   * Size token applied to the list.
   */
  size?: string;
  /**
   * Content to render when the list is empty.
   */
  emptyState?: ReactNode;
  /**
   * Whether the list's data is loading. Marks the list as busy and announces
   * the loading state to screen readers.
   * @default false
   */
  loading?: boolean;
  /**
   * Number of skeleton items to show while the list is `loading` and has no
   * items yet, for the first load. None of them can be selected or acted on,
   * and "select all" is disabled until the data has arrived. Before the first
   * load an item holds one line, after that it also has a description line if
   * most real items had one, and is as tall as the real items were on average.
   * Without it, a loading list with no items shows its `emptyState`.
   */
  skeletonItemCount?: number;
  /**
   * Whether rows can be selected, and how many at a time. Selection is view
   * state: read it with `onSelectionChange` and commit it yourself. For a
   * selection that submits with a form, use `SelectList` instead.
   * @default 'none'
   */
  selectionMode?: SelectionMode;
  /**
   * Whether to show a select-all checkbox above the rows, with a count of what
   * is selected. Has no effect unless `selectionMode="multiple"`.
   * @default false
   */
  allowSelectAll?: boolean;
  /** Ref to the DOM element the component renders. */
  ref?: Ref<HTMLDivElement>;
}

interface ListViewComponent {
  <T extends object = object>(props: ListViewProps<T>): ReactNode;
  Item: typeof ListViewItem;
}

const ListViewBase = <T extends object>({
  variant,
  size,
  emptyState,
  loading,
  skeletonItemCount,
  selectionMode = 'none',
  allowSelectAll,
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  children,
  ref,
  ...rest
}: ListViewProps<T>) => {
  const classNames = useClassNames({ component: 'ListView', variant, size });
  const listRef = useObjectRef(ref);
  const skeleton = useListSkeleton({
    loading,
    count: skeletonItemCount,
    items: rest.items,
    children,
    listRef,
  });
  const { showsSkeletons } = skeleton;

  const hasSelectAll = allowSelectAll === true && selectionMode === 'multiple';

  const [selection, setSelection] = useLiftedSelection(
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange
  );

  const { keys } = useSelectableKeys({
    children,
    items: rest.items,
    disabledKeys: rest.disabledKeys,
    selection,
    enabled: hasSelectAll,
  });

  // Covers select-all by keyboard, and keeps Escape from clearing a selection
  // before the data has arrived.
  const handleSelectionChange = useCallback(
    (keys: Selection) => {
      if (!showsSkeletons) setSelection(keys);
    },
    [showsSkeletons, setSelection]
  );

  // The values `toggleSelectAll()` sends, so header, Mod+A and `<Table>` agree.
  const onSelectAll = useCallback(
    (selected: boolean) => {
      if (selected) {
        setSelection('all');
        return;
      }
      if (rest.disallowEmptySelection) {
        return;
      }
      setSelection(new Set());
    },
    [setSelection, rest.disallowEmptySelection]
  );

  // `useClassNames` returns a fresh object, so memoise on the slot strings.
  const { item, label, description, title, indicator, actions } = classNames;
  const contextValue = useMemo(
    () => ({
      classNames: { item, label, description, title, indicator, actions },
    }),
    [item, label, description, title, indicator, actions]
  );

  return (
    <ListViewContext value={contextValue}>
      <div
        className={classNames.container}
        // The grid drops `aria-busy`, so the wrapper carries it.
        aria-busy={loading || undefined}
      >
        {hasSelectAll && (
          <SelectAllHeader
            keys={keys}
            selection={selection}
            onChange={onSelectAll}
            disabled={showsSkeletons || undefined}
            labelledBy={rest['aria-labelledby']}
            label={rest['aria-label']}
            classNames={{
              header: classNames.header,
              count: classNames.count,
            }}
          />
        )}
        <RACGridList
          {...(rest as RAC.GridListProps<object>)}
          {...(emptyState !== undefined && {
            renderEmptyState: () => emptyState,
          })}
          {...(showsSkeletons && {
            items: undefined,
            // Nothing on a placeholder may act, even where disabled rows stay actionable.
            disabledBehavior: 'all',
          })}
          ref={listRef}
          selectionMode={selectionMode}
          selectionBehavior="toggle"
          selectedKeys={selection}
          onSelectionChange={handleSelectionChange}
          className={cn(classNames.list, skeleton.className)}
          style={skeleton.style}
        >
          {showsSkeletons
            ? Array.from({ length: skeletonItemCount ?? 0 }, (_, index) => (
                <ListViewItem
                  key={index}
                  id={skeletonItemKey(index)}
                  textValue={skeleton.textValue}
                  disabled
                >
                  <ListSkeletonContent
                    description={skeleton.description}
                    labelClassName={classNames.label}
                    descriptionClassName={classNames.description}
                  />
                </ListViewItem>
              ))
            : children}
        </RACGridList>
      </div>
    </ListViewContext>
  );
};

const ListViewExported = ListViewBase as ListViewComponent;
ListViewExported.Item = ListViewItem;

export { ListViewExported as ListView };
