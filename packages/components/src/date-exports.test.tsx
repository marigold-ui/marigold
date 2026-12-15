import { renderHook } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { describe, expect, it } from 'vitest';
import * as Marigold from './index';
import {
  CalendarDate,
  type DateDuration,
  type DateValue,
  I18nProvider,
  Time,
  type TimeValue,
  isWeekend,
  parseDate,
  parseTime,
  useLocale,
} from './index';

// The date values an app needs to pass to the date components, re-exported so
// it does not have to install `@internationalized/date` itself (DST-1994).
const values = [
  'CalendarDate',
  'CalendarDateTime',
  'Time',
  'ZonedDateTime',
  'fromDate',
  'getLocalTimeZone',
  'isSameDay',
  'isWeekend',
  'maxDate',
  'minDate',
  'now',
  'parseAbsoluteToLocal',
  'parseDate',
  'parseDateTime',
  'parseTime',
  'parseZonedDateTime',
  'toCalendarDate',
  'toCalendarDateTime',
  'toTime',
  'today',
] as const;

describe('date exports', () => {
  it.each(values)('exports %s', name => {
    expect(typeof Marigold[name]).toBe('function');
  });

  it('parses into the exported classes and types', () => {
    const date: DateValue = parseDate('2026-11-26');
    const time: TimeValue = parseTime('09:30');
    const week: DateDuration = { weeks: 1 };

    expect(date).toBeInstanceOf(CalendarDate);
    expect(time).toBeInstanceOf(Time);
    expect(date.add(week).toString()).toBe('2026-12-03');
  });
});

// `isWeekend` needs a locale. `useLocale` is re-exported so a demo or app can
// read it without installing `@react-aria/i18n`, and it has to read the same
// context `I18nProvider` writes, or the locale is silently ignored.
describe('useLocale', () => {
  it('reads the locale set by I18nProvider', () => {
    const wrapper = ({ children }: PropsWithChildren) => (
      <I18nProvider locale="ar-AE">{children}</I18nProvider>
    );
    const { result } = renderHook(() => useLocale(), { wrapper });

    expect(result.current.locale).toBe('ar-AE');
    // Friday and Saturday are the weekend in the UAE, Sunday is not.
    expect(isWeekend(parseDate('2026-11-27'), result.current.locale)).toBe(
      true
    );
    expect(isWeekend(parseDate('2026-11-29'), result.current.locale)).toBe(
      false
    );
  });
});
