import { describe, expect, it } from 'vitest';
import { events } from './events';
import {
  type EventsSession,
  authorizeBulk,
  parseSession,
  queryEvents,
} from './events-query';

const emptySession: EventsSession = { overrides: {}, deleted: [] };

describe('queryEvents', () => {
  it('returns the full dataset with pageSize=all', () => {
    const result = queryEvents({ pageSize: 'all' });
    expect(result.totalItems).toBe(events.length);
    expect(result.items).toHaveLength(events.length);
  });

  it('paginates and clamps the page', () => {
    const result = queryEvents({ page: 999, pageSize: 10 });
    expect(result.safePage).toBe(result.totalPages);
    expect(result.items.length).toBeGreaterThan(0);
  });

  it('puts an event whose id equals the search first', () => {
    const result = queryEvents({ q: '13', pageSize: 'all' });
    expect(result.items[0].id).toBe('13');
    expect(result.totalItems).toBe(1);
  });

  it('searches name and venue', () => {
    const byName = queryEvents({ q: 'jazz night', pageSize: 'all' });
    expect(byName.totalItems).toBeGreaterThan(0);

    const byVenue = queryEvents({ q: 'cellar lounge', pageSize: 'all' });
    expect(byVenue.totalItems).toBeGreaterThan(0);
    expect(byVenue.items.every(event => event.venue === 'Cellar Lounge')).toBe(
      true
    );
  });

  it('filters by status', () => {
    const result = queryEvents({ status: 'Draft', pageSize: 'all' });
    expect(result.totalItems).toBeGreaterThan(0);
    expect(result.items.every(event => event.status === 'Draft')).toBe(true);
  });

  it('applies session overrides before filtering', () => {
    const draft = events.find(event => event.status === 'Draft')!;
    const session: EventsSession = {
      ...emptySession,
      overrides: { [draft.id]: { status: 'On sale' } },
    };

    const onSale = queryEvents({ status: 'On sale', pageSize: 'all', session });
    expect(onSale.items.some(event => event.id === draft.id)).toBe(true);
  });

  it('takes the capacity from the venue a bulk edit moved the event to', () => {
    const event = events.find(e => e.venue === 'Grand Avenue Ballroom')!;
    const session: EventsSession = {
      ...emptySession,
      overrides: { [event.id]: { venue: 'Oak Ridge Barn' } },
    };

    const result = queryEvents({ pageSize: 'all', session });
    const moved = result.items.find(e => e.id === event.id)!;
    expect(event.capacity).toBe(800);
    expect(moved.capacity).toBe(150);
  });

  it('removes session-deleted events', () => {
    const id = events[0].id;
    const session: EventsSession = { ...emptySession, deleted: [id] };

    const result = queryEvents({ pageSize: 'all', session });
    expect(result.totalItems).toBe(events.length - 1);
    expect(result.items.some(event => event.id === id)).toBe(false);
  });
});

describe('authorizeBulk', () => {
  const withVenue = events.find(event => event.venue !== null)!;
  const withoutVenue = events.find(event => event.venue === null)!;

  it('splits publish into succeeded and failed by venue', () => {
    const result = authorizeBulk('publish', [withVenue.id, withoutVenue.id]);
    expect(result.succeeded).toEqual([withVenue.id]);
    expect(result.failed).toEqual([
      { id: withoutVenue.id, reason: 'No venue assigned' },
    ]);
  });

  it('lets publish pass once the session assigned a venue', () => {
    const session: EventsSession = {
      ...emptySession,
      overrides: { [withoutVenue.id]: { venue: 'Cellar Lounge' } },
    };

    const result = authorizeBulk('publish', [withoutVenue.id], session);
    expect(result.succeeded).toEqual([withoutVenue.id]);
    expect(result.failed).toEqual([]);
  });

  it('rejects unknown and session-deleted ids', () => {
    const session: EventsSession = {
      ...emptySession,
      deleted: [withVenue.id],
    };

    const result = authorizeBulk('archive', ['nope', withVenue.id], session);
    expect(result.succeeded).toEqual([]);
    expect(result.failed).toHaveLength(2);
  });

  it('authorizes non-publish actions regardless of venue', () => {
    const result = authorizeBulk('archive', [withoutVenue.id]);
    expect(result.succeeded).toEqual([withoutVenue.id]);
  });
});

describe('parseSession', () => {
  const session: EventsSession = {
    overrides: { evt: { status: 'On sale' } },
    deleted: ['gone'],
  };

  it('parses a valid encoded payload', () => {
    expect(parseSession(JSON.stringify(session))).toEqual(session);
  });

  it('degrades to undefined for null, malformed JSON, and bad shapes', () => {
    expect(parseSession(null)).toBeUndefined();
    expect(parseSession('{ not json')).toBeUndefined();
    expect(parseSession(JSON.stringify({ overrides: 'nope' }))).toBeUndefined();
  });

  it('rejects oversized payloads before parsing', () => {
    const huge = JSON.stringify({
      overrides: {},
      deleted: [`${'x'.repeat(9000)}`],
    });
    expect(parseSession(huge)).toBeUndefined();
  });
});
