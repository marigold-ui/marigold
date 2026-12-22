import type { VenueQueryResult } from '@/lib/data/venues-query';
import {
  QueryClient,
  QueryClientProvider,
  keepPreviousData,
  useQuery,
} from '@tanstack/react-query';
import { useDeferredValue, useState } from 'react';
import { Autocomplete, Center } from '@marigold/components';

const fetchVenues = async (
  searchTerm: string,
  signal: AbortSignal
): Promise<VenueQueryResult> => {
  const params = new URLSearchParams({ q: searchTerm, pageSize: '10' });
  const response = await fetch(`/api/venues?${params}`, { signal });
  if (!response.ok) {
    throw new Error(`Could not load venues (${response.status})`);
  }
  return response.json();
};

const venueKeys = {
  all: ['venues'] as const,
  search: (term: string) => [...venueKeys.all, 'search', term] as const,
};

const useVenues = (searchTerm: string) =>
  useQuery({
    queryKey: venueKeys.search(searchTerm),
    queryFn: ({ signal }) => fetchVenues(searchTerm, signal),
    select: result => result.items,
    placeholderData: keepPreviousData,
    retry: 1,
  });

const ReactQueryAutocomplete = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const { data: items, isLoading, isError } = useVenues(deferredSearchTerm);
  return (
    <Autocomplete
      label="Search venues"
      items={items}
      value={searchTerm}
      onChange={setSearchTerm}
      allowsEmptyCollection
      emptyState={<Center>No venues found</Center>}
      loading={isLoading}
      error={isError}
      errorMessage="Venues could not be loaded. Try again."
    >
      {item => (
        <Autocomplete.Option id={item.id} textValue={item.name}>
          {item.name}
        </Autocomplete.Option>
      )}
    </Autocomplete>
  );
};

const queryClient = new QueryClient();

export default function Example() {
  return (
    <QueryClientProvider client={queryClient}>
      <ReactQueryAutocomplete />
    </QueryClientProvider>
  );
}
