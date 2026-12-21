import { createContext, use } from 'react';
import type { ComponentClassNames } from '@marigold/system';

export interface DataListContextValue {
  classNames: ComponentClassNames<'DataList'>;
  orientation: 'horizontal' | 'vertical';
  alignValue: 'right' | 'left';
}

export const DataListContext = createContext<DataListContextValue | null>(null);

export const useDataList = (part: string): DataListContextValue => {
  const ctx = use(DataListContext);
  if (!ctx) {
    throw new Error(`<${part}> must be used within a <DataList>.`);
  }
  return ctx;
};

/** Set by `DataList.Item`, so `Label` and `Value` can tell they sit in one. */
export const DataListItemContext = createContext(false);

export const useDataListItem = (part: string): DataListContextValue => {
  const ctx = useDataList(part);
  if (!use(DataListItemContext)) {
    throw new Error(`<${part}> must be used within a <DataList.Item>.`);
  }
  return ctx;
};
