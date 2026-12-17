import { venueSortColumns, venueSortDirections } from '@/lib/data/venues-query';
import {
  type inferParserType,
  parseAsStringLiteral,
  useQueryStates,
} from 'nuqs';

const sortParsers = {
  column: parseAsStringLiteral(venueSortColumns).withDefault('name'),
  direction: parseAsStringLiteral(venueSortDirections).withDefault('ascending'),
};

export type VenueSortDescriptor = inferParserType<typeof sortParsers>;

// Unlike useSearch/useFilter, sorting doesn't reset page — changing order
// preserves item count, so the current page stays meaningful.
export const useSort = () => useQueryStates(sortParsers, { history: 'push' });
