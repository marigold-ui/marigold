import { daysAgo, daysBetween } from '@/lib/data/dates';
import { events } from '@/lib/data/events';
import { people } from '@/lib/data/people';
import type { Person } from '@/lib/data/people';

// The one fictional customer every example belongs to. Riverside Events GmbH
// is invented, like everything it owns: the venues in `lib/data/venues.ts`, the
// staff in `lib/data/people.ts`, and the figures below. Domains use the
// reserved `example.com`.

// Organisation
// ---------------
export const organisation = {
  name: 'Riverside Events GmbH',
  plan: 'Team',
  seats: 25,
  /** The Team plan's price per month, in EUR. */
  monthlyPrice: 480,
  // A demo value in the German format, not a real VAT ID.
  vatId: 'DE 123 456 789',
  domain: 'example.com',
  /** Every address receives the invoices. */
  billingEmails: ['billing@example.com', 'accounting@example.com'],
  // An invented street in an invented town.
  address: {
    street: 'Uferweg 12',
    postcode: '12345',
    city: 'Riverside',
    country: 'Germany',
  },
} as const;

// Signed-in user
// ---------------
// One of the staff, so the person in the top bar also shows up in Users.
const findCurrentUser = (): Person => {
  const person = people.find(({ id }) => id === 'soundcheck');
  if (!person) {
    throw new Error('demo-data: the signed-in user is missing from people.ts');
  }
  return person;
};

export const currentUser = findCurrentUser();

// User status
// ---------------
// One label and badge variant per status, so no page prints the raw lowercase
// value. Colour only where it carries meaning (ADR-0009): most users are active,
// so Active stays neutral and the states that need a look have colour.
export const userStatus = {
  active: { label: 'Active', variant: 'default' },
  invited: { label: 'Invited', variant: 'info' },
  suspended: { label: 'Suspended', variant: 'error' },
} as const;

// Dates relative to today
// ---------------
// The helpers live in `lib/data/dates.ts`, shared with the events fixture. Call
// them while rendering, not at module level: the examples layout renders per
// request (`dynamic = 'force-dynamic'`), so "today" is never the build day.
export {
  daysAgo,
  daysFromNow,
  monthsAgo,
  monthsFromNow,
} from '@/lib/data/dates';

// `people.ts` stores fixed dates, and the docs demos that read it expect them
// as they are. The examples move every person's dates forward by the same
// number of days, so the most recent sign-in is today and the gaps between
// dates stay as written.
const peopleAnchor = new Date(
  Math.max(...people.map(({ lastActive }) => Date.parse(lastActive)))
);

/** A date from `people.ts`, moved forward so the newest one is today. */
export const personDate = (isoDate: string) =>
  daysAgo(daysBetween(new Date(isoDate), peopleAnchor));

// Business figures
// ---------------
// One set of numbers for the current month, shared by Dashboard and Analytics
// so the two pages agree.

// Tickets sold this month per venue, keyed by the ids in `lib/data/venues.ts`.
// The values add up to `ticketsSold` below.
export const ticketsSoldByVenue: Record<string, number> = {
  '4': 2480,
  '10': 1960,
  '1': 1310,
  '6': 1120,
  '5': 740,
  '8': 520,
  '2': 160,
  '7': 120,
  '3': 80,
  '9': 50,
};

// Events held this month per venue, same keys.
export const eventsByVenue: Record<string, number> = {
  '4': 3,
  '10': 4,
  '1': 3,
  '6': 5,
  '5': 6,
  '8': 2,
  '2': 4,
  '7': 3,
  '3': 1,
  '9': 1,
};

// Ticket revenue this month per venue in EUR, same keys. Each is the venue's
// tickets times a typical price there, so the per-ticket price varies. The
// values add up to `revenue` below.
export const revenueByVenue: Record<string, number> = {
  '4': 69_440,
  '10': 47_040,
  '1': 28_820,
  '6': 39_200,
  '5': 13_320,
  '8': 6_240,
  '2': 3_200,
  '7': 3_600,
  '3': 1_200,
  '9': 700,
};

const sum = (values: Record<string, number>) =>
  Object.values(values).reduce((a, b) => a + b, 0);

export const businessNumbers = {
  ticketsSold: sum(ticketsSoldByVenue),
  revenue: sum(revenueByVenue),
  // Counted from the events fixture, so it matches the events list.
  eventsOnSale: events.filter(event => event.status === 'On sale').length,
} as const;
