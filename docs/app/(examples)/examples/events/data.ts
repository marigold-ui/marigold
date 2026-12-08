import {
  type Event,
  type EventStatus,
  asOfToday,
  events,
} from '@/lib/data/events';
import { people } from '@/lib/data/people';
import { venues } from '@/lib/data/venues';

// Shared by the events list and the event detail. The events come from
// `lib/data/events.ts` with their dates moved to look ahead from today, the same
// way the dashboard and the bulk-actions list show them.

/** All events, dates moved to today. A function, so "today" is never frozen. */
export const getEvents = () => events.map(event => asOfToday(event));

export const getEvent = (id: string) => {
  const event = events.find(candidate => candidate.id === id);
  return event ? asOfToday(event) : undefined;
};

/** The event's start. Dates in the fixture are local to the venue, read as UTC. */
export const startsAt = (event: Event) =>
  new Date(`${event.date}T${event.time}:00Z`);

export const venueOf = (event: Event) =>
  venues.find(venue => venue.name === event.venue);

// Colour only where the status asks for attention (ADR-0009): on sale is live,
// a draft still needs work, an archived event is over.
export const eventStatus: Record<
  EventStatus,
  { label: string; variant: 'success' | 'info' | 'default' }
> = {
  'On sale': { label: 'On sale', variant: 'success' },
  Draft: { label: 'Draft', variant: 'info' },
  Archived: { label: 'Archived', variant: 'default' },
};

// The organiser is always Riverside Events GmbH. The contact person is one of
// its ticketing staff, picked by event id so every event keeps the same one.
const ticketingStaff = people.filter(
  person => person.team === 'ticketing' && person.status === 'active'
);

export const contactFor = (event: Event) =>
  ticketingStaff[Number(event.id) % ticketingStaff.length];

// Ticket categories
// ---------------
// Invented for this page and not part of the shared data. The quotas add up to
// the event's capacity and the sold counts add up to its reservations, so the
// numbers agree with the events list. Early bird sells first, then the rest
// splits between standard and VIP.

export interface TicketCategory {
  id: string;
  name: string;
  /** Price in EUR. `0` is free admission. */
  price: number;
  quota: number;
  sold: number;
}

export const getTicketCategories = (event: Event): TicketCategory[] => {
  const { capacity, reservations, price } = event;

  if (price === 0) {
    return [
      {
        id: 'free',
        name: 'Free admission',
        price: 0,
        quota: capacity,
        sold: reservations,
      },
    ];
  }

  const earlyQuota = Math.round(capacity * 0.1);
  const vipQuota = Math.round(capacity * 0.1);
  const standardQuota = capacity - earlyQuota - vipQuota;

  const earlySold = Math.min(earlyQuota, reservations);
  const rest = reservations - earlySold;
  const vipSold = Math.min(vipQuota, Math.round(rest * 0.15));
  const standardSold = rest - vipSold;

  return [
    {
      id: 'early-bird',
      name: 'Early bird',
      price: Math.round(price * 0.8),
      quota: earlyQuota,
      sold: earlySold,
    },
    {
      id: 'standard',
      name: 'Standard',
      price,
      quota: standardQuota,
      sold: standardSold,
    },
    {
      id: 'vip',
      name: 'VIP',
      price: price * 2,
      quota: vipQuota,
      sold: vipSold,
    },
  ];
};
