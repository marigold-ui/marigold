'use client';

import { venues } from '@/lib/data/venues';
import { Download } from 'lucide-react';
import {
  Button,
  Columns,
  Description,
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
import { downloadCsv } from '../../_shared/csv';
import {
  eventsByVenue,
  organisation,
  revenueByVenue,
  ticketsSoldByVenue,
} from '../../_shared/demo-data';
import { Stat, type StatProps } from '../../_shared/stat';

// Sales and traffic for the last 30 days. The venue figures come from
// `_shared/demo-data.ts`, the same ones the Dashboard adds up, so the two pages
// agree.

// Sessions per source. The shares are worked out from the sessions.
const sources = [
  { id: 'direct', source: 'Direct', sessions: 15_650 },
  { id: 'search', source: 'Search', sessions: 12_230 },
  { id: 'social', source: 'Social', sessions: 8_320 },
  { id: 'newsletter', source: 'Newsletter', sessions: 5_870 },
  { id: 'referral', source: 'Referral', sessions: 4_400 },
  { id: 'ads', source: 'Paid ads', sessions: 2_450 },
];
const totalSessions = sources.reduce((sum, s) => sum + s.sessions, 0);

const stats: StatProps[] = [
  {
    label: 'Sessions',
    value: <NumericFormat value={totalSessions} />,
    change: {
      value: 0.094,
      format: { style: 'percent', minimumFractionDigits: 1 },
      variant: 'success',
      against: 'vs previous 30 days',
    },
  },
  {
    label: 'Conversion rate',
    value: (
      <NumericFormat value={0.038} style="percent" minimumFractionDigits={1} />
    ),
    change: {
      value: 0.5,
      format: { minimumFractionDigits: 1 },
      suffix: 'pt',
      variant: 'success',
      against: 'vs previous 30 days',
    },
  },
  {
    label: 'Avg. rating',
    value: (
      <NumericFormat
        value={4.6}
        minimumFractionDigits={1}
        maximumFractionDigits={1}
      />
    ),
    hint: 'From 1,200 reviews',
  },
  {
    label: 'Refund rate',
    value: (
      <NumericFormat value={0.012} style="percent" minimumFractionDigits={1} />
    ),
    // Fewer refunds is good news, so the falling rate is a success.
    change: {
      value: -0.3,
      format: { minimumFractionDigits: 1 },
      suffix: 'pt',
      variant: 'success',
      against: 'vs previous 30 days',
    },
  },
];

// The six venues with the most tickets sold.
const topVenues = venues
  .map(venue => ({
    ...venue,
    events: eventsByVenue[venue.id] ?? 0,
    ticketsSold: ticketsSoldByVenue[venue.id] ?? 0,
    revenue: revenueByVenue[venue.id] ?? 0,
  }))
  .sort((a, b) => b.ticketsSold - a.ticketsSold)
  .slice(0, 6);

const totals = topVenues.reduce(
  (sum, venue) => ({
    events: sum.events + venue.events,
    ticketsSold: sum.ticketsSold + venue.ticketsSold,
    revenue: sum.revenue + venue.revenue,
  }),
  { events: 0, ticketsSold: 0, revenue: 0 }
);

const exportTopVenues = () =>
  downloadCsv(
    'top-venues.csv',
    ['Rank', 'Venue', 'City', 'Events', 'Tickets sold', 'Revenue (EUR)'],
    topVenues.map((venue, index) => [
      index + 1,
      venue.name,
      venue.city,
      venue.events,
      venue.ticketsSold,
      venue.revenue,
    ])
  );

const Currency = ({ value }: { value: number }) => (
  <NumericFormat
    value={value}
    style="currency"
    currency="EUR"
    maximumFractionDigits={0}
  />
);

const AnalyticsPage = () => (
  <Page>
    <Page.Header>
      <Title>Analytics</Title>
      <Description>
        Sales and website traffic for {organisation.name}, last 30 days.
      </Description>
      <Button onPress={exportTopVenues}>
        <Download />
        Export CSV
      </Button>
    </Page.Header>

    <Tiles stretch equalHeight tilesWidth="10rem" space="regular">
      {stats.map(stat => (
        <Stat key={stat.label} {...stat} />
      ))}
    </Tiles>

    <Columns columns={[2, 1]} space="regular" collapseAt="60rem">
      <Panel>
        <Panel.Header>
          <Title>Top venues</Title>
          <Description>Ranked by tickets sold.</Description>
        </Panel.Header>
        <Panel.Content bleed>
          <Scrollable>
            <Table aria-label="Top venues by tickets sold">
              <Table.Header>
                <Table.Column width={48} alignX="right">
                  #
                </Table.Column>
                <Table.Column rowHeader width="1fr" minWidth={200}>
                  Venue
                </Table.Column>
                <Table.Column width={80} alignX="right">
                  Events
                </Table.Column>
                <Table.Column width={120} alignX="right">
                  Tickets sold
                </Table.Column>
                <Table.Column width={120} alignX="right">
                  Revenue
                </Table.Column>
              </Table.Header>
              <Table.Body>
                {topVenues.map((venue, index) => (
                  <Table.Row key={venue.id} id={venue.id}>
                    <Table.Cell>{index + 1}</Table.Cell>
                    <Table.Cell textValue={venue.name}>
                      <Stack>
                        <Text>{venue.name}</Text>
                        <Text variant="muted" fontSize="sm">
                          {venue.city}
                        </Text>
                      </Stack>
                    </Table.Cell>
                    <Table.Cell>
                      <NumericFormat value={venue.events} />
                    </Table.Cell>
                    <Table.Cell>
                      <NumericFormat value={venue.ticketsSold} />
                    </Table.Cell>
                    <Table.Cell>
                      <Currency value={venue.revenue} />
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
              <Table.Footer>
                <Table.Row>
                  <Table.Cell colSpan={2} alignX="left">
                    Total, top 6
                  </Table.Cell>
                  <Table.Cell>
                    <NumericFormat value={totals.events} />
                  </Table.Cell>
                  <Table.Cell>
                    <NumericFormat value={totals.ticketsSold} />
                  </Table.Cell>
                  <Table.Cell>
                    <Currency value={totals.revenue} />
                  </Table.Cell>
                </Table.Row>
              </Table.Footer>
            </Table>
          </Scrollable>
        </Panel.Content>
      </Panel>

      <Panel>
        <Panel.Header>
          <Title>Traffic by source</Title>
        </Panel.Header>
        <Panel.Content bleed>
          <Scrollable>
            <Table aria-label="Traffic by source">
              <Table.Header>
                <Table.Column rowHeader width="1fr" minWidth={110}>
                  Source
                </Table.Column>
                <Table.Column width={100} alignX="right">
                  Sessions
                </Table.Column>
                <Table.Column width={80} alignX="right">
                  Share
                </Table.Column>
              </Table.Header>
              <Table.Body>
                {sources.map(source => (
                  <Table.Row key={source.id} id={source.id}>
                    <Table.Cell>{source.source}</Table.Cell>
                    <Table.Cell>
                      <NumericFormat value={source.sessions} />
                    </Table.Cell>
                    <Table.Cell>
                      <NumericFormat
                        value={source.sessions / totalSessions}
                        style="percent"
                      />
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          </Scrollable>
        </Panel.Content>
      </Panel>
    </Columns>
  </Page>
);

export default AnalyticsPage;
