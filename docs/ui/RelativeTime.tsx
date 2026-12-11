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
  // Older than six months shows the date.
  const text = !hydrated
    ? formatDate(date, 'UTC')
    : day().diff(date, 'month') > 6
      ? formatDate(date)
      : `${ago(date)} ago`;

  return <time dateTime={date.toISOString()}>{text}</time>;
};
