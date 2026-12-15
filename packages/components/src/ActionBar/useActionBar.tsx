import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import type { Key } from '@react-types/shared';
import type { Selection } from '../types';
import { useLiftedSelection } from '../utils/useLiftedSelection';
import { ActionBarContext } from './ActionBarContext';

export interface UseActionBarProps {
  /**
   * The controlled selected keys. Any iterable works, such as an array or a
   * `Set`. The hook hands them on as a `Selection`.
   */
  selectedKeys?: 'all' | Iterable<Key>;

  /**
   * The initial selected keys (uncontrolled). Any iterable works, such as an
   * array or a `Set`.
   */
  defaultSelectedKeys?: 'all' | Iterable<Key>;

  /**
   * Handler called when the selection changes.
   */
  onSelectionChange?: (keys: Selection) => void;

  /**
   * Render function that receives the current selection and returns an ActionBar element.
   * When provided, the Table will manage selection wiring automatically.
   */
  actionBar?: (selectedKeys: Selection) => ReactNode;
}

export interface UseActionBarReturn {
  /** Pass to Table's `selectedKeys` prop. */
  selectedKeys: Selection;

  /** Pass to Table's `onSelectionChange` prop. */
  onSelectionChange: (keys: Selection) => void;

  /** Measured height of the ActionBar in pixels. */
  actionBarHeight: number;

  /** The ActionBar overlay element to render as a sibling, or `null` when no actionBar. */
  actionBarOverlay: ReactNode;
}

export const useActionBar = ({
  selectedKeys: controlledKeys,
  defaultSelectedKeys,
  onSelectionChange,
  actionBar,
}: UseActionBarProps): UseActionBarReturn => {
  // Selection state (controlled/uncontrolled). Turns an array or any other
  // iterable into a Set, so the count and the callback always get a Selection.
  const [selectedKeys, handleSelectionChange] = useLiftedSelection(
    controlledKeys,
    defaultSelectedKeys,
    onSelectionChange
  );

  const clearSelection = useCallback(() => {
    handleSelectionChange(new Set());
  }, [handleSelectionChange]);

  const selectedItemCount: number | 'all' =
    selectedKeys === 'all' ? 'all' : selectedKeys.size;

  // ActionBar height measurement
  const [actionBarHeight, setActionBarHeight] = useState(0);

  const onHeightChange = useCallback(
    (height: number) => setActionBarHeight(height),
    []
  );

  let actionBarOverlay: ReactNode = null;

  if (actionBar) {
    const rendered = actionBar(selectedKeys);
    actionBarOverlay = (
      <ActionBarContext
        value={{
          selectedItemCount,
          onClearSelection: clearSelection,
          onHeightChange,
        }}
      >
        {rendered}
      </ActionBarContext>
    );
  }

  return {
    selectedKeys,
    onSelectionChange: handleSelectionChange,
    actionBarHeight,
    actionBarOverlay,
  };
};
