import { DAY, daysBetween } from './dates';
import { venues } from './venues';

// Static demo dataset for the bulk-actions example (app/(examples)/examples/bulk-actions).
//
// The mix is deliberate so every teaching moment of the bulk-actions pattern
// is reachable: drafts without a venue make `publish` fail deterministically
// (the partial-failure + retry loop), events sharing a venue/category/price
// drive the "Multiple values" handling in the bulk-edit drawer, and the
// tickets-sold counts feed the impact summary in the delete confirmation.

export const eventStatuses = ['Draft', 'On sale', 'Archived'] as const;
export type EventStatus = (typeof eventStatuses)[number];

// Options for the bulk-edit drawer selects.
export const eventVenues = [
  'Cellar Lounge',
  'Maple Court Theatre',
  'Bloomfield Garden Lawn',
  'Grand Avenue Ballroom',
  'Main Street Park Amphitheater',
  'Oak Ridge Barn',
  'Shakytown Comedy Club',
  'Broadway Community Center',
] as const;

export const eventCategories = [
  'Concert',
  'Theater',
  'Comedy',
  'Cinema',
  'Culinary',
  'Market',
] as const;

export interface Event {
  id: string;
  name: string;
  /** ISO date (yyyy-mm-dd) of the start, local to the venue. */
  date: string;
  /** Start time (HH:mm, local to the venue). */
  time: string;
  /** Venue name, or `null` while unassigned — publishing requires one. */
  venue: string | null;
  category: string;
  /** Ticket price in EUR. `0` marks a free event. */
  price: number;
  status: EventStatus;
  /** Tickets sold so far, shown as "Tickets sold" and named when deleting. */
  reservations: number;
  /**
   * Tickets on offer, the venue's capacity from `./venues`. Reservations are
   * counted against it. Derived through `capacityOf`, never written by hand, so
   * it follows the event when a bulk edit moves it to another venue.
   */
  capacity: number;
}

/** Capacity of a draft that has no venue yet. */
const UNASSIGNED_CAPACITY = 200;

const venueCapacity = new Map<string, number>(
  venues.map(venue => [venue.name, venue.capacity])
);

/** The capacity an event at `venue` offers. */
export const capacityOf = (venue: string | null): number =>
  (venue === null ? undefined : venueCapacity.get(venue)) ??
  UNASSIGNED_CAPACITY;

// The dates below are written as if today were 2 June 2026. `asOfToday` moves
// an event by the days since then, so the bulk-actions list always looks ahead
// from the real today. The API route applies it per request; the data here stays
// fixed, so docs demos that import `events` directly render the same on the
// server and in the browser.
const WRITTEN_FOR = new Date(Date.UTC(2026, 5, 2, 12));

export const asOfToday = (event: Event, now = new Date()): Event => {
  const shift = daysBetween(WRITTEN_FOR, now) * DAY;
  const date = new Date(Date.parse(`${event.date}T00:00:00Z`) + shift);
  return { ...event, date: date.toISOString().slice(0, 10) };
};

const fixture: Omit<Event, 'capacity'>[] = [
  {
    id: '1',
    name: 'Jazz Night',
    date: '2026-08-12',
    time: '20:00',
    venue: 'Cellar Lounge',
    category: 'Concert',
    price: 24,
    status: 'On sale',
    reservations: 47,
  },
  {
    id: '2',
    name: 'Improv Jam',
    date: '2026-08-14',
    time: '20:00',
    venue: 'Maple Court Theatre',
    category: 'Comedy',
    price: 15,
    status: 'Archived',
    reservations: 0,
  },
  {
    id: '3',
    name: 'Film Club: Cinema Paradiso',
    date: '2026-08-15',
    time: '21:30',
    venue: 'Bloomfield Garden Lawn',
    category: 'Cinema',
    price: 9,
    status: 'On sale',
    reservations: 112,
  },
  {
    id: '4',
    name: 'Market Square Wine Tasting',
    date: '2026-08-16',
    time: '18:30',
    venue: null,
    category: 'Culinary',
    price: 45,
    status: 'Draft',
    reservations: 0,
  },
  {
    id: '5',
    name: 'An Evening of Schubert',
    date: '2026-08-19',
    time: '20:00',
    venue: 'Grand Avenue Ballroom',
    category: 'Concert',
    price: 32,
    status: 'On sale',
    reservations: 88,
  },
  {
    id: '6',
    name: 'Poetry Slam',
    date: '2026-08-21',
    time: '20:00',
    venue: 'Maple Court Theatre',
    category: 'Comedy',
    price: 12,
    status: 'Draft',
    reservations: 0,
  },
  {
    id: '7',
    name: 'Nosferatu with Live Score',
    date: '2026-08-22',
    time: '21:30',
    venue: 'Bloomfield Garden Lawn',
    category: 'Cinema',
    price: 9,
    status: 'On sale',
    reservations: 74,
  },
  {
    id: '8',
    name: 'Craft Beer Festival',
    date: '2026-08-23',
    time: '18:30',
    venue: null,
    category: 'Culinary',
    price: 18,
    status: 'Draft',
    reservations: 0,
  },
  {
    id: '9',
    name: 'Blues Session',
    date: '2026-08-28',
    time: '20:00',
    venue: 'Cellar Lounge',
    category: 'Concert',
    price: 19,
    status: 'On sale',
    reservations: 35,
  },
  {
    id: '10',
    name: 'Vintage & Flea Market',
    date: '2026-08-30',
    time: '10:00',
    venue: 'Main Street Park Amphitheater',
    category: 'Market',
    price: 0,
    status: 'On sale',
    reservations: 0,
  },
  {
    id: '11',
    name: 'The Visit',
    date: '2026-09-04',
    time: '19:30',
    venue: 'Shakytown Comedy Club',
    category: 'Theater',
    price: 28,
    status: 'On sale',
    reservations: 96,
  },
  {
    id: '12',
    name: "Makers' Market",
    date: '2026-09-05',
    time: '10:00',
    venue: 'Broadway Community Center',
    category: 'Market',
    price: 5,
    status: 'Draft',
    reservations: 0,
  },
  {
    id: '13',
    name: 'Jazz Matinee',
    date: '2026-09-06',
    time: '11:00',
    venue: 'Cellar Lounge',
    category: 'Concert',
    price: 24,
    status: 'Draft',
    reservations: 0,
  },
  {
    id: '14',
    name: 'Strings by Candlelight',
    date: '2026-09-11',
    time: '20:00',
    venue: 'Main Street Park Amphitheater',
    category: 'Concert',
    price: 22,
    status: 'On sale',
    reservations: 141,
  },
  {
    id: '15',
    name: 'Natural Wine Tasting',
    date: '2026-09-12',
    time: '18:30',
    venue: 'Oak Ridge Barn',
    category: 'Culinary',
    price: 45,
    status: 'On sale',
    reservations: 58,
  },
  {
    id: '16',
    name: 'Stand-up Showcase',
    date: '2026-09-13',
    time: '20:00',
    venue: 'Maple Court Theatre',
    category: 'Comedy',
    price: 15,
    status: 'On sale',
    reservations: 83,
  },
  {
    id: '17',
    name: 'Swing Dance Social',
    date: '2026-09-18',
    time: '20:00',
    venue: 'Oak Ridge Barn',
    category: 'Concert',
    price: 24,
    status: 'On sale',
    reservations: 44,
  },
  {
    id: '18',
    name: 'The Robber Hotzenplotz (Ages 5+)',
    date: '2026-09-19',
    time: '15:00',
    venue: 'Shakytown Comedy Club',
    category: 'Theater',
    price: 8,
    status: 'On sale',
    reservations: 120,
  },
  {
    id: '19',
    name: 'Street Food Market',
    date: '2026-09-20',
    time: '10:00',
    venue: null,
    category: 'Market',
    price: 3,
    status: 'Draft',
    reservations: 0,
  },
  {
    id: '20',
    name: 'Soul Night',
    date: '2026-09-25',
    time: '20:00',
    venue: 'Cellar Lounge',
    category: 'Concert',
    price: 26,
    status: 'On sale',
    reservations: 51,
  },
  {
    id: '21',
    name: 'Faust, Part One',
    date: '2026-10-02',
    time: '19:30',
    venue: 'Shakytown Comedy Club',
    category: 'Theater',
    price: 28,
    status: 'On sale',
    reservations: 102,
  },
  {
    id: '22',
    name: "Winemakers' Fair",
    date: '2026-10-03',
    time: '18:30',
    venue: 'Oak Ridge Barn',
    category: 'Culinary',
    price: 25,
    status: 'On sale',
    reservations: 133,
  },
  {
    id: '23',
    name: 'Chopin Piano Recital',
    date: '2026-10-04',
    time: '20:00',
    venue: 'Grand Avenue Ballroom',
    category: 'Concert',
    price: 35,
    status: 'Draft',
    reservations: 0,
  },
  {
    id: '24',
    name: 'Poetry Slam All-Stars',
    date: '2026-10-09',
    time: '20:00',
    venue: 'Maple Court Theatre',
    category: 'Comedy',
    price: 12,
    status: 'On sale',
    reservations: 67,
  },
  {
    id: '25',
    name: 'Night Flea Market',
    date: '2026-10-10',
    time: '18:00',
    venue: 'Broadway Community Center',
    category: 'Market',
    price: 4,
    status: 'Archived',
    reservations: 0,
  },
  {
    id: '26',
    name: 'Brahms: Symphony No. 4',
    date: '2026-10-16',
    time: '20:00',
    venue: 'Grand Avenue Ballroom',
    category: 'Concert',
    price: 38,
    status: 'On sale',
    reservations: 154,
  },
  {
    id: '27',
    name: 'Whisky Tasting',
    date: '2026-10-17',
    time: '18:30',
    venue: null,
    category: 'Culinary',
    price: 59,
    status: 'Draft',
    reservations: 0,
  },
  {
    id: '28',
    name: 'Improv Battle',
    date: '2026-10-23',
    time: '20:00',
    venue: 'Maple Court Theatre',
    category: 'Comedy',
    price: 16,
    status: 'On sale',
    reservations: 39,
  },
  {
    id: '29',
    name: 'Jazz Night: Special Guest',
    date: '2026-10-24',
    time: '20:00',
    venue: 'Cellar Lounge',
    category: 'Concert',
    price: 29,
    status: 'Draft',
    reservations: 0,
  },
  {
    id: '30',
    name: 'Hitchcock Night: Psycho',
    date: '2026-10-30',
    time: '21:30',
    venue: 'Bloomfield Garden Lawn',
    category: 'Cinema',
    price: 11,
    status: 'On sale',
    reservations: 87,
  },
  {
    id: '31',
    name: 'The Satire Hour',
    date: '2026-11-06',
    time: '20:00',
    venue: 'Shakytown Comedy Club',
    category: 'Comedy',
    price: 24,
    status: 'On sale',
    reservations: 71,
  },
  {
    id: '32',
    name: 'Antiques Market',
    date: '2026-11-07',
    time: '10:00',
    venue: 'Broadway Community Center',
    category: 'Market',
    price: 0,
    status: 'Archived',
    reservations: 0,
  },
  {
    id: '33',
    name: 'Beethoven String Quartets',
    date: '2026-11-13',
    time: '20:00',
    venue: 'Grand Avenue Ballroom',
    category: 'Concert',
    price: 32,
    status: 'Draft',
    reservations: 0,
  },
  {
    id: '34',
    name: 'Gin Tasting',
    date: '2026-11-14',
    time: '18:30',
    venue: null,
    category: 'Culinary',
    price: 49,
    status: 'Draft',
    reservations: 0,
  },
  {
    id: '35',
    name: 'The Physicists',
    date: '2026-11-20',
    time: '19:30',
    venue: 'Shakytown Comedy Club',
    category: 'Theater',
    price: 28,
    status: 'On sale',
    reservations: 64,
  },
  {
    id: '36',
    name: 'Blues & Bourbon',
    date: '2026-11-21',
    time: '20:00',
    venue: 'Cellar Lounge',
    category: 'Concert',
    price: 27,
    status: 'On sale',
    reservations: 42,
  },
  {
    id: '37',
    name: 'Art & Design Market',
    date: '2026-11-27',
    time: '16:00',
    venue: 'Main Street Park Amphitheater',
    category: 'Market',
    price: 0,
    status: 'On sale',
    reservations: 0,
  },
  {
    id: '38',
    name: 'Spoken Word Open Mic',
    date: '2026-11-28',
    time: '20:00',
    venue: 'Maple Court Theatre',
    category: 'Comedy',
    price: 12,
    status: 'Draft',
    reservations: 0,
  },
  {
    id: '39',
    name: 'Gospel Choir Concert',
    date: '2026-12-05',
    time: '18:00',
    venue: 'Grand Avenue Ballroom',
    category: 'Concert',
    price: 30,
    status: 'On sale',
    reservations: 178,
  },
  {
    id: '40',
    name: 'Jazz & Tapas Evening',
    date: '2026-12-11',
    time: '18:30',
    venue: null,
    category: 'Culinary',
    price: 21,
    status: 'Draft',
    reservations: 0,
  },
  {
    id: '41',
    name: 'Gala Concert',
    date: '2026-12-31',
    time: '19:00',
    venue: 'Grand Avenue Ballroom',
    category: 'Concert',
    price: 55,
    status: 'On sale',
    reservations: 203,
  },
  {
    id: '42',
    name: 'Sketch Comedy Live',
    date: '2027-01-16',
    time: '20:00',
    venue: 'Shakytown Comedy Club',
    category: 'Comedy',
    price: 26,
    status: 'On sale',
    reservations: 33,
  },
];

export const events: Event[] = fixture.map(event => ({
  ...event,
  capacity: capacityOf(event.venue),
}));
