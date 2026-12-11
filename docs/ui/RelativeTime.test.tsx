import { renderToString } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import { RelativeTime } from './RelativeTime';

// A page is prerendered at build time and hydrated later. Anything in the
// server render that depends on the current time breaks hydration.
const date = new Date('2026-12-11T23:30:00Z');

const serverHtmlAt = (now: Date) => {
  vi.setSystemTime(now);
  return renderToString(<RelativeTime date={date} />);
};

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

test('renders the same on the server whenever it renders', () => {
  vi.useFakeTimers();

  expect(serverHtmlAt(new Date('2026-12-12T00:13:00Z'))).toBe(
    serverHtmlAt(new Date('2026-12-11T23:39:00Z'))
  );
});

test('renders the date in UTC on the server, whatever its time zone', () => {
  vi.useFakeTimers();
  vi.stubEnv('TZ', 'America/Los_Angeles');

  expect(serverHtmlAt(new Date('2026-12-11T23:39:00Z'))).toBe(
    '<time dateTime="2026-12-11T23:30:00.000Z">December 11, 2026</time>'
  );
});
