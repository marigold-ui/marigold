import type { VenueQueryResult } from '@/lib/data/venues-query';
import { useEffect, useState } from 'react';
import { Center, ComboBox, useAsyncList } from '@marigold/components';

export default function Example() {
  const [showLoading, setShowLoading] = useState(false);

  const list = useAsyncList({
    async load({ signal, filterText = '' }) {
      const params = new URLSearchParams({ q: filterText, pageSize: '10' });
      const response = await fetch(`/api/venues?${params}`, { signal });
      if (!response.ok) {
        throw new Error(`Could not load venues (${response.status})`);
      }
      const { items }: VenueQueryResult = await response.json();
      return { items };
    },
  });

  // Only show loading after a short delay to avoid flicker for fast APIs
  useEffect(() => {
    if (list.isLoading) {
      const timer = setTimeout(() => setShowLoading(true), 500);
      return () => clearTimeout(timer);
    } else {
      queueMicrotask(() => setShowLoading(false));
    }
  }, [list.isLoading]);

  const isError = list.loadingState === 'error';
  const emptyMessage = isError
    ? 'Venues could not be loaded'
    : list.loadingState === 'loading'
      ? 'Loading venues…'
      : 'No venues found';

  return (
    <ComboBox
      label="Default venue"
      items={list.items}
      value={list.filterText}
      onChange={list.setFilterText}
      loading={showLoading}
      allowsEmptyCollection
      emptyState={<Center>{emptyMessage}</Center>}
      error={isError}
      errorMessage="Venues could not be loaded. Try again."
    >
      {item => <ComboBox.Option id={item.id}>{item.name}</ComboBox.Option>}
    </ComboBox>
  );
}
