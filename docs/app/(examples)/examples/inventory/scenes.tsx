'use client';

import { events } from '@/lib/data/events';
import { people } from '@/lib/data/people';
import { venues } from '@/lib/data/venues';
import { CalendarDate } from '@internationalized/date';
import { Copy, Pencil, Share2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  ActionMenu,
  Aspect,
  Badge,
  Button,
  Card,
  ComboBox,
  DateFormat,
  DatePicker,
  Description,
  FileField,
  Inline,
  NumberField,
  NumericFormat,
  SectionMessage,
  Stack,
  Switch,
  TagField,
  Text,
  TextValue,
  Title,
  useToast,
} from '@marigold/components';
import { daysFromNow } from '../../_shared/demo-data';

// Each scene is a Card with an h2 title, so the page outline reads h1 → h2.
// Every scene shows one primary action at most.

const toCalendarDate = (date: Date) =>
  new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate());

// Venue card
// ---------------
const venue = venues.find(({ id }) => id === '4')!;

export const VenueScene = () => (
  <Card headingLevel={2} stretch>
    <Card.Media>
      <Aspect ratio="widescreen">
        <img
          src={venue.image}
          alt={venue.name}
          className="size-full object-cover"
        />
      </Aspect>
    </Card.Media>
    <Card.Header>
      <Title>{venue.name}</Title>
      <Description>
        {venue.city}, {venue.country}
      </Description>
    </Card.Header>
    <Card.Content>
      <Stack space="related">
        <Inline alignX="between">
          <Text variant="muted" fontSize="sm">
            Capacity
          </Text>
          <Text weight="medium">
            <NumericFormat value={venue.capacity} /> guests
          </Text>
        </Inline>
        <Inline alignX="between">
          <Text variant="muted" fontSize="sm">
            Rating
          </Text>
          <Text weight="medium">
            <NumericFormat
              value={venue.rating}
              minimumFractionDigits={1}
              maximumFractionDigits={1}
            />{' '}
            / 5
          </Text>
        </Inline>
        <Inline alignX="between" alignY="center">
          <Text variant="muted" fontSize="sm">
            Next free date
          </Text>
          <Text weight="medium">
            <DateFormat
              value={new Date(`${venue.nextAvailable}T00:00:00`)}
              dateStyle="medium"
            />
          </Text>
        </Inline>
      </Stack>
    </Card.Content>
    <Card.Footer>
      <Button variant="primary">Request booking</Button>
    </Card.Footer>
  </Card>
);

// Event status
// ---------------
// The states an event moves through, one label and badge variant each. Colour
// only where it carries meaning (ADR-0009). Draft matches the events list.
const eventState = {
  onSale: { label: 'On sale', variant: 'success' },
  fewLeft: { label: 'Few tickets left', variant: 'warning' },
  soldOut: { label: 'Sold out', variant: 'default' },
  draft: { label: 'Draft', variant: 'info' },
  cancelled: { label: 'Cancelled', variant: 'error' },
} as const;

// Invented for this scene, in the same world as `lib/data/events.ts`. The
// events list only knows Draft, On sale and Archived, so these stay out of it.
const upcoming: { id: string; name: string; state: keyof typeof eventState }[] =
  [
    { id: 'u1', name: 'Harbour Lights Festival', state: 'onSale' },
    { id: 'u2', name: 'Late Night Laughs', state: 'fewLeft' },
    { id: 'u3', name: 'Barn Dance Revival', state: 'soldOut' },
    { id: 'u4', name: 'Pavilion Sunset Sessions', state: 'draft' },
    { id: 'u5', name: 'Lawn Opera Picnic', state: 'cancelled' },
  ];

export const EventStatusScene = () => (
  <Card headingLevel={2} stretch>
    <Card.Header>
      <Title>Upcoming events</Title>
      <Description>Next 30 days</Description>
    </Card.Header>
    <Card.Content>
      <Stack space="related">
        {upcoming.map(({ id, name, state }) => {
          const { label, variant } = eventState[state];
          return (
            <Inline key={id} alignX="between" alignY="center" noWrap>
              <Text>{name}</Text>
              <Badge variant={variant}>{label}</Badge>
            </Inline>
          );
        })}
      </Stack>
    </Card.Content>
  </Card>
);

// Ticket sale
// ---------------
const saleEvent = events.find(({ id }) => id === '1')!;

export const TicketSaleScene = () => {
  const [quantity, setQuantity] = useState(2);
  return (
    <Card headingLevel={2} stretch>
      <Card.Header>
        <Title>{saleEvent.name}</Title>
        <Description>{saleEvent.venue}</Description>
      </Card.Header>
      <Card.Content>
        <Stack space="regular">
          <NumberField
            label="Tickets"
            value={quantity}
            onChange={setQuantity}
            minValue={1}
            maxValue={8}
            description="Up to 8 tickets per order."
          />
          <Inline alignX="between" alignY="center">
            <Text variant="muted" fontSize="sm">
              Total
            </Text>
            <Text weight="medium">
              <NumericFormat
                value={
                  saleEvent.price * (Number.isNaN(quantity) ? 0 : quantity)
                }
                style="currency"
                currency="EUR"
              />
            </Text>
          </Inline>
        </Stack>
      </Card.Content>
      <Card.Footer>
        <Button variant="primary">Add to basket</Button>
      </Card.Footer>
    </Card>
  );
};

// Organiser picker
// ---------------
export const OrganiserScene = () => (
  <Card headingLevel={2} stretch>
    <Card.Header>
      <Title>Event organiser</Title>
      <Description>
        Gets the questions guests send about this event.
      </Description>
    </Card.Header>
    <Card.Content>
      <ComboBox
        label="Organiser"
        defaultSelectedKey="encore"
        menuTrigger="focus"
      >
        {people.map(person => (
          <ComboBox.Option
            key={person.id}
            id={person.id}
            textValue={person.name}
          >
            <Inline space="related" alignY="center" noWrap>
              <img
                src={person.avatar}
                alt=""
                className="size-6 rounded-full object-cover"
              />
              <Stack>
                <TextValue>{person.name}</TextValue>
                <Description>{person.position}</Description>
              </Stack>
            </Inline>
          </ComboBox.Option>
        ))}
      </ComboBox>
    </Card.Content>
  </Card>
);

// Date and time
// ---------------
export const DateScene = () => (
  <Card headingLevel={2} stretch>
    <Card.Header>
      <Title>Doors open</Title>
      <Description>Guests see this date on their tickets.</Description>
    </Card.Header>
    <Card.Content>
      <DatePicker
        label="Event date"
        defaultValue={toCalendarDate(daysFromNow(12))}
      />
    </Card.Content>
  </Card>
);

// Upload
// ---------------
export const UploadScene = () => (
  <Card headingLevel={2} stretch>
    <Card.Header>
      <Title>Event image</Title>
      <Description>Shown on the ticket shop and in the newsletter.</Description>
    </Card.Header>
    <Card.Content>
      <FileField
        label="Cover image"
        accept={['image/png', 'image/jpeg']}
        description="PNG or JPG, at least 1600 px wide."
      />
    </Card.Content>
  </Card>
);

// Notifications
// ---------------
export const NotificationsScene = () => (
  <Card headingLevel={2} stretch>
    <Card.Header>
      <Title>Notifications</Title>
      <Description>What we e-mail you about.</Description>
    </Card.Header>
    <Card.Content>
      <Stack space="regular">
        <Switch
          label="New orders"
          description="One e-mail per order."
          defaultSelected
        />
        <Switch
          label="Daily sales summary"
          description="Sent every morning at 8:00."
          defaultSelected
        />
        <Switch
          label="Low ticket stock"
          description="When fewer than 20 tickets are left."
        />
      </Stack>
    </Card.Content>
  </Card>
);

// Feedback
// ---------------
const draftEvent = events.find(({ id }) => id === '6')!;

export const FeedbackScene = () => {
  const { addToast } = useToast();
  return (
    <Card headingLevel={2} stretch>
      <Card.Header>
        <Title>{draftEvent.name}</Title>
        <Description>Draft, not visible in the ticket shop.</Description>
      </Card.Header>
      <Card.Content>
        <SectionMessage variant="info">
          <SectionMessage.Title>Ready to publish</SectionMessage.Title>
          <SectionMessage.Content>
            Ticket sales start as soon as you publish.
          </SectionMessage.Content>
        </SectionMessage>
      </Card.Content>
      <Card.Footer>
        <Button
          variant="primary"
          onPress={() =>
            addToast({
              title: `${draftEvent.name} published`,
              description: 'Tickets are on sale now.',
              variant: 'success',
            })
          }
        >
          Publish event
        </Button>
      </Card.Footer>
    </Card>
  );
};

// Menu and actions
// ---------------
const menuEvent = events.find(({ id }) => id === '5')!;

export const ActionsScene = () => (
  <Card headingLevel={2} stretch>
    <Card.Header>
      <Title>{menuEvent.name}</Title>
      <Description>{menuEvent.venue}</Description>
    </Card.Header>
    <Card.Content>
      <Inline alignX="between" alignY="center" noWrap>
        <Text variant="muted" fontSize="sm">
          <NumericFormat value={menuEvent.reservations} /> of{' '}
          <NumericFormat value={menuEvent.capacity} /> tickets sold
        </Text>
        <ActionMenu aria-label={`Actions for ${menuEvent.name}`}>
          <ActionMenu.Item id="edit">
            <Pencil /> Edit
          </ActionMenu.Item>
          <ActionMenu.Item id="duplicate">
            <Copy /> Duplicate
          </ActionMenu.Item>
          <ActionMenu.Item id="share">
            <Share2 /> Share
          </ActionMenu.Item>
          <ActionMenu.Item id="delete" variant="destructive">
            <Trash2 /> Delete event
          </ActionMenu.Item>
        </ActionMenu>
      </Inline>
    </Card.Content>
  </Card>
);

// Tags
// ---------------
const genres = [
  { id: 'jazz', label: 'Jazz' },
  { id: 'blues', label: 'Blues' },
  { id: 'classical', label: 'Classical' },
  { id: 'comedy', label: 'Comedy' },
  { id: 'theatre', label: 'Theatre' },
  { id: 'film', label: 'Film' },
];

export const TagsScene = () => (
  <Card headingLevel={2} stretch>
    <Card.Header>
      <Title>Genres</Title>
      <Description>Guests filter the ticket shop by these.</Description>
    </Card.Header>
    <Card.Content>
      <TagField label="Genres" defaultValue={['jazz', 'blues']}>
        {genres.map(genre => (
          <TagField.Option key={genre.id} id={genre.id}>
            {genre.label}
          </TagField.Option>
        ))}
      </TagField>
    </Card.Content>
  </Card>
);
