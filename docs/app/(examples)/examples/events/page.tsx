'use client';

import { CalendarPlus } from 'lucide-react';
import {
  Badge,
  DateFormat,
  Description,
  Link,
  LinkButton,
  NumericFormat,
  Page,
  Panel,
  Scrollable,
  Table,
  Text,
  Title,
} from '@marigold/components';
import { eventStatus, getEvents, startsAt } from './data';

// The events of the App Shell: upcoming events first, each one links to its
// detail page. Bulk operations on many events live in the Bulk Actions example.

const getUpcoming = () => {
  const today = new Date().toISOString().slice(0, 10);
  return getEvents()
    .filter(event => event.status !== 'Archived' && event.date >= today)
    .sort((a, b) => startsAt(a).getTime() - startsAt(b).getTime());
};

const EventsPage = () => {
  const upcoming = getUpcoming();

  return (
    <Page>
      <Page.Header>
        <Title>Events</Title>
        <Description>
          <NumericFormat value={upcoming.length} /> upcoming events
        </Description>
        <LinkButton variant="primary" href="/examples/event-form">
          <CalendarPlus />
          Create event
        </LinkButton>
      </Page.Header>

      <Panel>
        <Panel.Content bleed>
          <Scrollable>
            <Table aria-label="Upcoming events">
              <Table.Header>
                <Table.Column
                  rowHeader
                  sticky="start"
                  width="2fr"
                  minWidth={200}
                >
                  Event
                </Table.Column>
                <Table.Column width={200}>Date</Table.Column>
                <Table.Column width="1fr" minWidth={170}>
                  Venue
                </Table.Column>
                <Table.Column width={100}>Status</Table.Column>
                <Table.Column width={130} alignX="right">
                  Tickets sold
                </Table.Column>
              </Table.Header>
              <Table.Body>
                {upcoming.map(event => (
                  <Table.Row key={event.id} id={event.id}>
                    <Table.Cell textValue={event.name}>
                      <Link href={`/examples/events/${event.id}`}>
                        {event.name}
                      </Link>
                    </Table.Cell>
                    <Table.Cell>
                      <DateFormat
                        value={startsAt(event)}
                        dateStyle="medium"
                        timeStyle="short"
                        timeZone="UTC"
                      />
                    </Table.Cell>
                    <Table.Cell>
                      {event.venue ?? <Text variant="muted">No venue</Text>}
                    </Table.Cell>
                    <Table.Cell>
                      <Badge variant={eventStatus[event.status].variant}>
                        {eventStatus[event.status].label}
                      </Badge>
                    </Table.Cell>
                    <Table.Cell>
                      <NumericFormat value={event.reservations} /> /{' '}
                      <NumericFormat value={event.capacity} />
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          </Scrollable>
        </Panel.Content>
      </Panel>
    </Page>
  );
};

export default EventsPage;
