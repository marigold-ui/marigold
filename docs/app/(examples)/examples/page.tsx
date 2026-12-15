'use client';

import { asOfToday, events } from '@/lib/data/events';
import { people } from '@/lib/data/people';
import { venues } from '@/lib/data/venues';
import { CalendarPlus } from 'lucide-react';
import { useLocale } from '@react-aria/i18n';
import {
  Badge,
  Columns,
  DateFormat,
  Description,
  Inline,
  Link,
  LinkButton,
  NumericFormat,
  Page,
  Panel,
  Scrollable,
  Stack,
  Table,
  Text,
  Tiles,
  Title,
} from '@marigold/components';
import { useWorkspace } from '../_shared';
import { businessNumbers, userStatus } from '../_shared/demo-data';
import { Stat, type StatProps } from '../_shared/stat';
import { getInvoices, invoiceStatus } from './billing/invoices';

// The landing screen of the example app: what an organiser looks at first.
// The figures come from `_shared/demo-data.ts`, so they match Analytics, and
// every link lands on a real page.

const stats: StatProps[] = [
  {
    label: 'Events on sale',
    value: <NumericFormat value={businessNumbers.eventsOnSale} />,
    change: { value: 3, variant: 'success', against: 'vs previous 30 days' },
  },
  {
    label: 'Tickets sold',
    value: <NumericFormat value={businessNumbers.ticketsSold} />,
    change: {
      value: 0.052,
      format: { style: 'percent', minimumFractionDigits: 1 },
      variant: 'success',
      against: 'vs previous 30 days',
    },
  },
  {
    label: 'Active venues',
    value: <NumericFormat value={venues.length} />,
    hint: '1 added',
  },
  {
    label: 'Revenue',
    value: (
      <NumericFormat
        value={businessNumbers.revenue}
        style="currency"
        currency="EUR"
        notation="compact"
        maximumFractionDigits={1}
      />
    ),
    // Compact, so the figure fits a tile two to a row on a phone. Analytics
    // shows the exact amounts.
    change: {
      value: 0.081,
      format: { style: 'percent', minimumFractionDigits: 1 },
      variant: 'success',
      against: 'vs previous 30 days',
    },
  },
];

// The next five events on sale, with dates moved to look ahead from today.
const getUpcomingEvents = () => {
  const today = new Date().toISOString().slice(0, 10);
  return events
    .map(event => asOfToday(event))
    .filter(event => event.status === 'On sale' && event.date >= today)
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
    .slice(0, 5)
    .map(event => ({
      ...event,
      start: new Date(`${event.date}T${event.time}`),
    }));
};

// Things only a person can resolve, each linking to the page that resolves it.
// The events list opens unfiltered: it has no filter for drafts without a venue.
const getAttention = () => {
  const draftsWithoutVenue = events.filter(
    event => event.status === 'Draft' && event.venue === null
  ).length;
  const failedInvoice = getInvoices().find(
    invoice => invoice.status === 'failed'
  );
  const invited = people.filter(person => person.status === 'invited').length;

  return [
    {
      id: 'drafts',
      // Not the Draft status, which the events list shows as `info`: what
      // needs attention here is the missing venue.
      badge: { label: 'No venue', variant: 'warning' },
      text: (
        <>
          <NumericFormat value={draftsWithoutVenue} />{' '}
          {draftsWithoutVenue === 1 ? 'draft has' : 'drafts have'} no venue yet
        </>
      ),
      link: { label: 'View events', href: '/examples/events' },
    },
    ...(failedInvoice
      ? [
          {
            id: 'invoice',
            badge: invoiceStatus.failed,
            text: (
              <>
                We could not charge the{' '}
                <DateFormat
                  value={failedInvoice.date}
                  month="long"
                  timeZone="UTC"
                />{' '}
                invoice
              </>
            ),
            link: { label: 'View billing', href: '/examples/billing' },
          },
        ]
      : []),
    {
      id: 'invitations',
      badge: userStatus.invited,
      text: (
        <>
          <NumericFormat value={invited} />{' '}
          {invited === 1 ? 'invitation is' : 'invitations are'} pending
        </>
      ),
      link: { label: 'View users', href: '/examples/users' },
    },
  ];
};

// What the team did lately, newest first. A function, so the dates are worked
// out on every render, not once per server.
const getActivity = () => [
  {
    id: 'a1',
    who: 'headliner',
    text: 'published "Swing Dance Social"',
    days: 0,
  },
  {
    id: 'a2',
    who: 'turnstile',
    text: 'refunded order #48213 (€89.00)',
    days: 1,
  },
  {
    id: 'a3',
    who: 'soundcheck',
    text: 'added Hillcrest Open Pavilion to venues',
    days: 2,
  },
  { id: 'a4', who: 'doors', text: 'opened sales for "Jazz Night"', days: 3 },
  {
    id: 'a5',
    who: 'sponsor',
    text: 'scheduled the newsletter for "An Evening of Schubert"',
    days: 4,
  },
  { id: 'a6', who: 'cue', text: 'signed off 7 stage plans', days: 6 },
];

// "yesterday", "4 days ago", in the locale of the surrounding provider.
const RelativeDay = ({ days }: { days: number }) => {
  const { locale } = useLocale();
  return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(
    -days,
    'day'
  );
};

// "Sandy 'Soundcheck' Vega" -> "Sandy Vega"
const plainName = (name: string) => name.replace(/ '.*?'/, '');

const DashboardPage = () => {
  // Follows the organizer people switch to in the command palette.
  const { organizer } = useWorkspace();
  return (
    <Page>
      <Page.Header>
        <Title>Dashboard</Title>
        <Description>
          Sales and activity for {organizer.name}, last 30 days.
        </Description>
        <LinkButton variant="primary" href="/examples/event-form">
          <CalendarPlus />
          Create event
        </LinkButton>
      </Page.Header>

      <Tiles stretch equalHeight tilesWidth="10rem" space="regular">
        {stats.map(stat => (
          <Stat key={stat.label} {...stat} />
        ))}
      </Tiles>

      <Columns columns={[2, 1]} space="regular" collapseAt="60rem">
        <Stack space="regular">
          <Panel>
            <Panel.Header>
              <Title>Needs attention</Title>
            </Panel.Header>
            <Panel.Content>
              <Stack space="regular">
                {getAttention().map(item => (
                  <Inline
                    key={item.id}
                    space="related"
                    alignX="between"
                    alignY="center"
                  >
                    <Inline space="related" alignY="center">
                      <Badge variant={item.badge.variant}>
                        {item.badge.label}
                      </Badge>
                      <Text>{item.text}</Text>
                    </Inline>
                    <Link href={item.link.href}>{item.link.label}</Link>
                  </Inline>
                ))}
              </Stack>
            </Panel.Content>
          </Panel>

          <Panel>
            <Panel.Header>
              <Title>Upcoming events</Title>
              <Description>The next five events on sale.</Description>
              <LinkButton variant="ghost" size="small" href="/examples/events">
                View all
              </LinkButton>
            </Panel.Header>
            <Panel.Content bleed>
              <Scrollable>
                <Table aria-label="Upcoming events">
                  <Table.Header>
                    <Table.Column rowHeader width="1fr" minWidth={180}>
                      Event
                    </Table.Column>
                    <Table.Column width={190}>Date</Table.Column>
                    <Table.Column width="1fr" minWidth={170}>
                      Venue
                    </Table.Column>
                    <Table.Column width={120} alignX="right">
                      Tickets sold
                    </Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {getUpcomingEvents().map(event => (
                      <Table.Row key={event.id} id={event.id}>
                        <Table.Cell textValue={event.name}>
                          <Link href={`/examples/events/${event.id}`}>
                            {event.name}
                          </Link>
                        </Table.Cell>
                        <Table.Cell>
                          <DateFormat
                            value={event.start}
                            dateStyle="medium"
                            timeStyle="short"
                          />
                        </Table.Cell>
                        <Table.Cell>{event.venue}</Table.Cell>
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
        </Stack>

        <Panel>
          <Panel.Header>
            <Title>Recent activity</Title>
          </Panel.Header>
          <Panel.Content>
            <Stack space="regular">
              {getActivity().map(entry => {
                const person = people.find(({ id }) => id === entry.who);
                if (!person) return null;
                return (
                  <Inline key={entry.id} space="related" alignY="top" noWrap>
                    <img
                      src={person.avatar}
                      alt=""
                      className="block size-8 shrink-0 rounded-full"
                    />
                    <Stack>
                      <Text fontSize="sm">
                        {plainName(person.name)} {entry.text}
                      </Text>
                      <Text variant="muted" fontSize="xs">
                        <RelativeDay days={entry.days} />
                      </Text>
                    </Stack>
                  </Inline>
                );
              })}
            </Stack>
          </Panel.Content>
        </Panel>
      </Columns>
    </Page>
  );
};

export default DashboardPage;
