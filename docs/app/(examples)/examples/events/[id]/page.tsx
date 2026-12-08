'use client';

import type { EventStatus } from '@/lib/data/events';
import { venueTypes } from '@/lib/data/venues';
import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { notFound, useParams } from 'next/navigation';
import {
  ActionMenu,
  Aspect,
  Badge,
  Button,
  ButtonGroup,
  Columns,
  DateFormat,
  Description,
  EmptyState,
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
  Title,
} from '@marigold/components';
import { organisation } from '../../../_shared/demo-data';
import {
  contactFor,
  eventStatus,
  getEvent,
  getTicketCategories,
  startsAt,
  venueOf,
} from '../data';

// The event detail is the drill-in from the events list, the dashboard's
// "Upcoming events" and the bulk-actions table (the "Detail / record" layout,
// like the user detail): a primary column with what the event offers (ticket
// categories and the venue) and a narrower "Overview" column for status and
// metadata.

// The destructive action in "More actions" depends on the status: a draft is
// deleted, an event on sale is cancelled, an archived event is kept.
const destructiveAction = (status: EventStatus) => {
  switch (status) {
    case 'Draft':
      return { id: 'delete', label: 'Delete draft' };
    case 'On sale':
      return { id: 'cancel', label: 'Cancel event' };
    case 'Archived':
      return undefined;
  }
};

// One row of the facts recipe for a narrow panel: muted label, value beside it.
const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <Inline space="related" alignX="between" alignY="center">
    <Text variant="muted" fontSize="sm">
      {label}
    </Text>
    {children}
  </Inline>
);

// One pair of the facts recipe for a wide panel: label above the value.
const FactPair = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <Stack space="tight">
    <Text variant="muted" fontSize="sm">
      {label}
    </Text>
    <Text weight="medium">{children}</Text>
  </Stack>
);

const EventDetailPage = () => {
  const params = useParams<{ id: string }>();
  const event = getEvent(params.id);

  if (!event) notFound();

  const status = eventStatus[event.status];
  const venue = venueOf(event);
  const contact = contactFor(event);
  const categories = getTicketCategories(event);
  const destructive = destructiveAction(event.status);
  const start = startsAt(event);

  return (
    <Page>
      <Page.Header>
        <Title>{event.name}</Title>
        <Description>
          <DateFormat
            value={start}
            weekday="short"
            day="numeric"
            month="short"
            year="numeric"
            timeZone="UTC"
          />
          {' · '}
          {event.venue ?? 'No venue yet'}
        </Description>
        <ButtonGroup aria-label="Event actions">
          {event.status === 'Draft' ? (
            <LinkButton variant="primary" href="/examples/event-form">
              Edit event
            </LinkButton>
          ) : (
            <LinkButton variant="primary" href="/examples/analytics">
              View ticket sales
            </LinkButton>
          )}
          <ActionMenu size="icon" aria-label="More actions">
            <ActionMenu.Item id="duplicate">Duplicate</ActionMenu.Item>
            <ActionMenu.Item id="share">Share</ActionMenu.Item>
            {destructive && (
              <ActionMenu.Item id={destructive.id} variant="destructive">
                {destructive.label}
              </ActionMenu.Item>
            )}
          </ActionMenu>
        </ButtonGroup>
      </Page.Header>

      <Columns columns={[2, 1]} space="regular" collapseAt="60rem">
        {/* Primary column: what the event offers */}
        <Stack space="regular">
          <Panel>
            <Panel.Header>
              <Title>Ticket categories</Title>
              <Button variant="ghost" size="small">
                <Plus />
                Add category
              </Button>
            </Panel.Header>
            <Panel.Content bleed>
              <Scrollable>
                <Table aria-label="Ticket categories">
                  <Table.Header>
                    <Table.Column rowHeader width="1fr" minWidth={160}>
                      Category
                    </Table.Column>
                    <Table.Column width={100} alignX="right">
                      Price
                    </Table.Column>
                    <Table.Column width={140} alignX="right">
                      Sold
                    </Table.Column>
                    <Table.Column width={110}>Availability</Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {categories.map(category => (
                      <Table.Row key={category.id} id={category.id}>
                        <Table.Cell>{category.name}</Table.Cell>
                        <Table.Cell>
                          {category.price === 0 ? (
                            'Free'
                          ) : (
                            <NumericFormat
                              value={category.price}
                              style="currency"
                              currency="EUR"
                              maximumFractionDigits={0}
                            />
                          )}
                        </Table.Cell>
                        <Table.Cell>
                          <NumericFormat value={category.sold} /> /{' '}
                          <NumericFormat value={category.quota} />
                        </Table.Cell>
                        <Table.Cell>
                          {category.sold >= category.quota ? (
                            <Badge>Sold out</Badge>
                          ) : (
                            <Text variant="muted" fontSize="sm">
                              <NumericFormat
                                value={category.quota - category.sold}
                              />{' '}
                              left
                            </Text>
                          )}
                        </Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table>
              </Scrollable>
            </Panel.Content>
          </Panel>

          <Panel>
            <Panel.Header>
              <Title>Venue</Title>
            </Panel.Header>
            <Panel.Content>
              {venue ? (
                <Columns columns={[1, 1]} space="regular" collapseAt="36rem">
                  <Aspect ratio="widescreen">
                    <img
                      src={venue.image}
                      alt={venue.name}
                      className="size-full object-cover"
                    />
                  </Aspect>
                  <Stack space="regular">
                    <Stack space="related">
                      <Text weight="semibold">{venue.name}</Text>
                      <Text variant="muted" fontSize="sm">
                        {venue.description}
                      </Text>
                    </Stack>
                    <FactPair label="Address">
                      {venue.street}, {venue.postcode} {venue.city}
                    </FactPair>
                    <FactPair label="Type">{venueTypes[venue.type]}</FactPair>
                    <FactPair label="Walk to public transport">
                      <NumericFormat
                        value={venue.publicTransitMinutes}
                        style="unit"
                        unit="minute"
                        unitDisplay="long"
                      />
                    </FactPair>
                  </Stack>
                </Columns>
              ) : (
                <EmptyState
                  title="No venue yet"
                  description="Choose a venue before you publish this event."
                  action={
                    <LinkButton size="small" href="/examples/event-form">
                      Choose venue
                    </LinkButton>
                  }
                />
              )}
            </Panel.Content>
          </Panel>
        </Stack>

        {/* Secondary column: status and at-a-glance metadata */}
        <Panel>
          <Panel.Header>
            <Title>Overview</Title>
          </Panel.Header>
          <Panel.Content>
            <Stack space="related">
              <Fact label="Status">
                <Badge variant={status.variant}>{status.label}</Badge>
              </Fact>
              <Fact label="Category">
                <Text weight="medium">{event.category}</Text>
              </Fact>
              <Fact label="Date">
                <Text weight="medium">
                  <DateFormat
                    value={start}
                    dateStyle="medium"
                    timeStyle="short"
                    timeZone="UTC"
                  />
                </Text>
              </Fact>
              <Fact label="Capacity">
                <Text weight="medium">
                  <NumericFormat value={event.capacity} />
                </Text>
              </Fact>
              <Fact label="Sold">
                <Text weight="medium">
                  <NumericFormat value={event.reservations} /> (
                  <NumericFormat
                    value={event.reservations / event.capacity}
                    style="percent"
                  />
                  )
                </Text>
              </Fact>
              <Fact label="Organiser">
                <Text weight="medium">{organisation.name}</Text>
              </Fact>
              <Fact label="Contact">
                <Link href={`/examples/users/${contact.id}`}>
                  {contact.name}
                </Link>
              </Fact>
            </Stack>
          </Panel.Content>
        </Panel>
      </Columns>
    </Page>
  );
};

export default EventDetailPage;
