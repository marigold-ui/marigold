'use client';

import { ago, day } from '@/lib/date';
import { useSyncExternalStore } from 'react';

export interface RelativeTimeProps {
  date: Date;
}

const formatDate = (date: Date, timeZone?: string) =>
  Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone,
  }).format(date);

const subscribe = () => () => {};

// False on the server and while hydrating, true from the next render on.
const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

export const RelativeTime = ({ date }: RelativeTimeProps) => {
  const hydrated = useHydrated();

  // A relative time depends on "now", which differs between the build and the
  // visit, so the server and the first client render show the date in UTC.
  if (!hydrated) {
    return <time dateTime={date.toISOString()}>{formatDate(date, 'UTC')}</time>;
  }

  // Show date when given date is more than 6 months ago
  const isMoreThanSixMonthsAgo = day().diff(date, 'month') > 6;

  return (
    <time dateTime={date.toISOString()}>
      {isMoreThanSixMonthsAgo ? formatDate(date) : `${ago(date)} ago`}
    </time>
  );
};
