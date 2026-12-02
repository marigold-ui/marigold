'use client';

import {
  amenitiesOptions,
  parkingOptions,
  seatingTypeOptions,
  venueCities,
  venueTraits,
  venueTypes,
} from '@/lib/data/venues';
import type { VenueFacets } from '@/lib/data/venues-query';
import { parseDate } from '@internationalized/date';
import { useQueryClient } from '@tanstack/react-query';
import { type SubmitEvent, useRef, useState } from 'react';
import {
  Accordion,
  Badge,
  Button,
  Checkbox,
  DateRangePicker,
  Drawer,
  Form,
  Inline,
  NumberField,
  OverflowRegion,
  Radio,
  SearchField,
  Select,
  Slider,
  Stack,
  Tag,
  TagField,
  Text,
  Tooltip,
  VisuallyHidden,
  parseFormData,
  useToast,
} from '@marigold/components';
import { Download, ListFilter } from '@marigold/icons';
import { FetchingIndicator } from './FetchingIndicator';
import { exportVenuesToCsv } from './csv';
import { venueKeys } from './hooks/queryKeys';
import { useDeletedVenues } from './hooks/useDeletedVenues';
import {
  type FilterFormData,
  type FilterKeys,
  MAX_CAPACITY,
  MAX_PRICE,
  type VenueFilter,
  activeKeys,
  formToFilter,
  useFilter,
} from './hooks/useFilter';
import { useFilterPreview } from './hooks/useFilterPreview';
import { useSearch } from './hooks/useSearch';
import { useVenueQueryParams } from './hooks/useVenues';
import { fetchVenues } from './hooks/venuesApi';

// Muted count inside the label, so assistive tech announces it with the option.
const withCount = (label: string, count?: number) =>
  count === undefined ? (
    label
  ) : (
    <Inline space="related" alignY="center">
      {label}
      <Text variant="muted">({count})</Text>
    </Inline>
  );

// Index-based checkbox group over one of the option arrays. Values are the
// option indexes as strings, matching how the venue records reference them.
const OptionGroup = ({
  label,
  name,
  options,
  selected,
  counts,
}: {
  label: string;
  name: string;
  options: readonly string[];
  selected: number[];
  counts?: number[];
}) => (
  <Checkbox.Group label={label} name={name} defaultValue={selected.map(String)}>
    {options.map((option, index) => (
      <Checkbox
        key={option}
        value={String(index)}
        label={withCount(option, counts?.[index])}
      />
    ))}
  </Checkbox.Group>
);

// Which filter keys live in which panel section, for the header badges.
const SECTION_KEYS: Record<string, FilterKeys[]> = {
  essentials: ['types', 'city', 'available', 'capacity', 'price'],
  quality: ['rating', 'traits'],
  facilities: ['amenities', 'parking', 'seating'],
};

// `[start, end]` ISO strings from the URL → a DateRangePicker range value.
const toDateRange = (available: string[]) =>
  available.length === 2
    ? { start: parseDate(available[0]), end: parseDate(available[1]) }
    : null;

// Collapsed sections must not hide active filters, so each header carries the
// number of active filters inside it.
const SectionHeader = ({ title, count }: { title: string; count: number }) => (
  <Accordion.Header>
    <Inline space="related" alignY="center">
      {title}
      {count > 0 && <Badge>{count}</Badge>}
    </Inline>
  </Accordion.Header>
);

// The panel groups its filters into collapsible sections so it opens with a
// compact overview; the most-used group is expanded by default.
const FilterForm = ({
  filter,
  facets,
  sectionCounts,
  onDraftChange,
}: {
  filter: VenueFilter;
  facets?: VenueFacets;
  sectionCounts: Record<string, number>;
  /**
   * TagField and DateRangePicker render their overlays in portals, outside
   * the wrapper that listens for draft changes (see FilterBar), so they
   * report changes through their own onChange instead.
   */
  onDraftChange: () => void;
}) => (
  <Accordion allowsMultipleExpanded defaultExpandedKeys={['essentials']}>
    <Accordion.Item id="essentials">
      <SectionHeader title="Essentials" count={sectionCounts.essentials} />
      <Accordion.Content>
        <Stack space="regular">
          <OptionGroup
            label="Type"
            name="types"
            options={venueTypes}
            selected={filter.types}
            counts={facets?.types}
          />
          <TagField
            label="City"
            name="city"
            placeholder="Search cities"
            defaultValue={filter.city}
            onChange={onDraftChange}
          >
            {venueCities.map(city => (
              <TagField.Option key={city} id={city}>
                {city}
              </TagField.Option>
            ))}
          </TagField>
          <DateRangePicker
            label="Available between"
            startName="availableStart"
            endName="availableEnd"
            defaultValue={toDateRange(filter.available)}
            onChange={onDraftChange}
          />
          <NumberField
            label="Min. capacity"
            name="capacity"
            defaultValue={filter.capacity}
            minValue={0}
            maxValue={MAX_CAPACITY}
            step={100}
          />
          {/* Step 500: 100 stops from 0 to MAX_PRICE, so the track and the
              arrow keys stay usable, with 20 stops below 10,000 where most
              venues sit. */}
          <Slider
            label="Max. price"
            name="price"
            defaultValue={filter.price}
            step={500}
            maxValue={MAX_PRICE}
            formatOptions={{
              style: 'currency',
              currency: 'EUR',
              minimumFractionDigits: 0,
            }}
          />
        </Stack>
      </Accordion.Content>
    </Accordion.Item>

    <Accordion.Item id="quality">
      <SectionHeader title="Quality" count={sectionCounts.quality} />
      <Accordion.Content>
        <Stack space="regular">
          {/* Same tiers as the quick filter in the bar — both edit the same
              `rating` state, so they always agree. */}
          <Radio.Group
            label="Min. rating"
            name="rating"
            orientation="horizontal"
            defaultValue={
              filter.rating === 0 ? undefined : String(filter.rating)
            }
          >
            <Radio value="3">{withCount('3+ ★', facets?.rating[3])}</Radio>
            <Radio value="4">{withCount('4+ ★', facets?.rating[4])}</Radio>
            <Radio value="5">{withCount('5 ★', facets?.rating[5])}</Radio>
          </Radio.Group>
          <Tag.Group
            label="Traits"
            name="traits"
            selectionMode="multiple"
            defaultSelectedKeys={filter.traits}
          >
            {venueTraits.map(trait => (
              <Tag key={trait} id={trait}>
                {trait}
              </Tag>
            ))}
          </Tag.Group>
        </Stack>
      </Accordion.Content>
    </Accordion.Item>

    <Accordion.Item id="facilities">
      <SectionHeader title="Facilities" count={sectionCounts.facilities} />
      <Accordion.Content>
        <Stack space="regular">
          <OptionGroup
            label="Amenities"
            name="amenities"
            options={amenitiesOptions}
            selected={filter.amenities}
            counts={facets?.amenities}
          />
          <OptionGroup
            label="Parking"
            name="parking"
            options={parkingOptions}
            selected={filter.parking}
            counts={facets?.parking}
          />
          <OptionGroup
            label="Seating"
            name="seating"
            options={seatingTypeOptions}
            selected={filter.seating}
            counts={facets?.seating}
          />
        </Stack>
      </Accordion.Content>
    </Accordion.Item>
  </Accordion>
);

// Same folding as parseFormData, reading the form element directly since the
// draft handlers live on a wrapper around the fields, not on the form itself.
const readFormData = (form: HTMLFormElement): FilterFormData => {
  const result: Record<string, FormDataEntryValue | FormDataEntryValue[]> = {};
  for (const [key, value] of new FormData(form).entries()) {
    const prev = result[key];
    result[key] =
      prev === undefined
        ? value
        : [...(Array.isArray(prev) ? prev : [prev]), value];
  }
  return result as FilterFormData;
};

// Quick filters are shortcuts to filters that still live in the panel: they
// share the same URL state and apply instantly.
const TypeQuickFilter = () => {
  const { filter, setFilter } = useFilter();

  return (
    <Select
      aria-label="Type"
      selectionMode="multiple"
      placeholder="Type"
      width={36}
      value={filter.types.map(String)}
      onChange={keys => setFilter({ types: [...keys].map(Number) })}
      // Show the dimension and a count, the applied tags carry the values.
      renderValue={(_items, { count }) => (
        <>
          <Inline space="related" alignY="center" aria-hidden="true">
            <span>Type</span>
            <Badge>{count}</Badge>
          </Inline>
          <VisuallyHidden>{`${count} selected`}</VisuallyHidden>
        </>
      )}
    >
      {venueTypes.map((label, index) => (
        <Select.Option key={label} id={String(index)}>
          {label}
        </Select.Option>
      ))}
    </Select>
  );
};

// A field-shaped control, so the bar reads as one family of inputs. Single
// select, so the trigger simply shows the chosen value.
const RatingQuickFilter = () => {
  const { filter, setFilter } = useFilter();

  return (
    <Select
      aria-label="Minimum rating"
      width={36}
      value={String(filter.rating)}
      onChange={key => setFilter({ rating: Number(key) })}
    >
      <Select.Option id="0">Any rating</Select.Option>
      <Select.Option id="3">3+ ★</Select.Option>
      <Select.Option id="4">4+ ★</Select.Option>
      <Select.Option id="5">5 ★</Select.Option>
    </Select>
  );
};

// Date is a frequent filter, so it earns a spot in the bar. The built-in
// presets put the common ranges one click away; the calendar in the same
// popover covers everything else.
const AvailabilityQuickFilter = () => {
  const { filter, setFilter } = useFilter();

  return (
    <DateRangePicker
      aria-label="Availability"
      presets={['next-7-days', 'next-30-days', 'this-month', 'this-quarter']}
      value={toDateRange(filter.available)}
      onChange={range =>
        setFilter({
          available: range
            ? [range.start.toString(), range.end.toString()]
            : [],
        })
      }
    />
  );
};

export const FilterBar = () => {
  const [search, setSearch] = useSearch();
  const { filter, setFilterFromForm, activeFilterKeys } = useFilter();

  // The field keeps its own text while the user types and only commits on
  // submit. When the URL value changes from elsewhere ("Clear all filters",
  // back/forward), the field follows it. Adjusting state during render
  // instead of remounting keeps focus in the field after Enter.
  const [searchInput, setSearchInput] = useState(search);
  const [syncedSearch, setSyncedSearch] = useState(search);
  if (search !== syncedSearch) {
    setSyncedSearch(search);
    setSearchInput(search);
  }
  const activeCount = activeFilterKeys().length;

  // Draft form state, read on every interaction with the drawer form. It
  // feeds the live result count on the Apply button; the filter itself is
  // still committed only on submit.
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<FilterFormData | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const { resultCount, facets } = useFilterPreview(draft, open);

  // Section badges follow the draft, like the preview queries.
  const draftActive = activeKeys(draft ? formToFilter(draft) : filter);
  const sectionCounts = Object.fromEntries(
    Object.entries(SECTION_KEYS).map(([section, keys]) => [
      section,
      keys.filter(key => draftActive.includes(key)).length,
    ])
  );

  const onOpenChange = (isOpen: boolean) => {
    if (!isOpen) setDraft(null);
    setOpen(isOpen);
  };

  // pointerup covers clicks, drags and tag toggles, keyup typing and keyboard
  // interaction. The read is deferred so React has committed the interaction
  // before FormData is taken; the count query is debounced, so over-reporting
  // from these broad events is fine.
  const updateDraft = () => {
    setTimeout(() => {
      if (formRef.current) setDraft(readFormData(formRef.current));
    }, 0);
  };

  const onFilterSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFilterFromForm(parseFormData<FilterFormData>(e));
    setOpen(false);
  };

  return (
    <Inline space="related" alignY="center" noWrap>
      <SearchField
        aria-label="Search venues"
        placeholder="Search venues"
        width={56}
        autoComplete="off"
        value={searchInput}
        onChange={setSearchInput}
        onSubmit={setSearch}
        onClear={() => setSearch('')}
      />
      {/* The quick filters live in a region that hides them one by one as the
          bar narrows, so it never wraps to a second line. Every one of them
          also lives in the panel behind "All filters", so a hidden quick
          filter stays reachable. */}
      <OverflowRegion>
        <TypeQuickFilter />
        <RatingQuickFilter />
        <AvailabilityQuickFilter />
      </OverflowRegion>
      <Drawer.Trigger open={open} onOpenChange={onOpenChange}>
        <Button>
          <ListFilter /> All filters
          {activeCount > 0 && <Badge variant="primary">{activeCount}</Badge>}
        </Button>
        <Drawer closeButton>
          <Form ref={formRef} onSubmit={onFilterSubmit} unstyled>
            <Drawer.Title>Filter venues</Drawer.Title>
            {/* Bled so the Accordion's dividers run edge to edge, while its
                headers stay aligned with the Drawer title. */}
            <Drawer.Content bleed>
              {/* FilterForm is uncontrolled. Remount on URL state changes
                    so defaultValue picks up the latest filter values. */}
              <div
                onChange={updateDraft}
                onPointerUp={updateDraft}
                onKeyUp={updateDraft}
              >
                <FilterForm
                  key={JSON.stringify(filter)}
                  filter={filter}
                  facets={facets}
                  sectionCounts={sectionCounts}
                  onDraftChange={updateDraft}
                />
              </div>
            </Drawer.Content>
            <Drawer.Actions>
              <Button slot="close">Close</Button>
              {/* Previews the outcome before committing */}
              <Button variant="primary" type="submit">
                {resultCount === undefined
                  ? 'Apply'
                  : `Show ${resultCount} result${resultCount === 1 ? '' : 's'}`}
              </Button>
            </Drawer.Actions>
          </Form>
        </Drawer>
      </Drawer.Trigger>
      <Inline alignY="center" space="related" noWrap>
        <FetchingIndicator />
        <ResetDemo />
        <ExportButton />
      </Inline>
    </Inline>
  );
};

// A view action: exports the whole filtered result, not only the visible
// page, so it fetches the same query once more without pagination. Icon-only
// with a tooltip, so the bar keeps room for the search field on a phone.
// The fetch runs outside the table's error boundary, so a failure is
// reported here, with a toast.
const ExportButton = () => {
  const params = useVenueQueryParams();
  const { addToast } = useToast();

  const exportCsv = async () => {
    try {
      const { items } = await fetchVenues({ ...params, pageSize: 'all' });
      exportVenuesToCsv(items);
    } catch {
      addToast({
        title: 'Could not export venues',
        description: 'The CSV could not be created. Please try again.',
        variant: 'error',
      });
    }
  };

  return (
    <Tooltip.Trigger>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Export venues as CSV"
        onPress={exportCsv}
      >
        <Download aria-hidden="true" />
      </Button>
      <Tooltip>Export venues as CSV</Tooltip>
    </Tooltip.Trigger>
  );
};

// Restores any venues deleted this session. Deletions live in client state
// (see useDeletedVenues), so resetting them and invalidating the list brings
// every venue back — no server round-trip needed.
const ResetDemo = () => {
  const queryClient = useQueryClient();
  const { excludedIds, reset } = useDeletedVenues();

  if (excludedIds.length === 0) return null;

  return (
    <Button
      variant="ghost"
      size="small"
      onPress={() => {
        reset();
        queryClient.invalidateQueries({ queryKey: venueKeys.lists() });
      }}
    >
      Reset demo
    </Button>
  );
};
