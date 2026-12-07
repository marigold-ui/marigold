import { parseAsInteger, useQueryStates } from 'nuqs';

// Ten rows keeps pagination engaged on the 50-venue demo dataset. Real apps
// typically default to 25 or 50.
export const usePagination = () =>
  useQueryStates(
    {
      page: parseAsInteger.withDefault(1),
      pageSize: parseAsInteger.withDefault(10),
    },
    { history: 'push' }
  );
