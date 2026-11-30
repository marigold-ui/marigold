'use client';

import { events } from '@/lib/data/events';
import { people } from '@/lib/data/people';
import { uploads } from '@/lib/data/uploads';
import { amenitiesOptions, venues } from '@/lib/data/venues';
import { CalendarDate, Time } from '@internationalized/date';
import {
  CalendarPlus,
  Copy,
  Download,
  FileText,
  Pencil,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';
import { useState } from 'react';
import {
  ActionMenu,
  Aspect,
  Badge,
  Button,
  Card,
  Checkbox,
  ComboBox,
  DateFormat,
  DatePicker,
  Description,
  FileField,
  IconButton,
  Inline,
  NumberField,
  NumericFormat,
  Radio,
  SectionMessage,
  Select,
  Stack,
  Switch,
  TagField,
  Text,
  TextField,
  TextValue,
  TimeField,
  Title,
  useToast,
} from '@marigold/components';
import { daysFromNow } from '../../_shared/demo-data';

// Each card is an h2 under the page's h1 and has at most one primary action.

const toCalendarDate = (date: Date) =>
  new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate());

// Venue
// ---------------
const venue = venues.find(({ id }) => id === '4')!;

export const VenueCard = () => (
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
        {venue.street}, {venue.city}
      </Description>
    </Card.Header>
    <Card.Content>
      <Stack space="regular">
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
              Day rate
            </Text>
            <Text weight="medium">
              <NumericFormat
                value={[venue.price.from, venue.price.to]}
                style="currency"
                currency="EUR"
                maximumFractionDigits={0}
              />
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
          <Inline alignX="between">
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
        <Inline space="related">
          {venue.amenities.map(amenity => (
            <Badge key={amenity}>{amenitiesOptions[amenity]}</Badge>
          ))}
        </Inline>
      </Stack>
    </Card.Content>
    <Card.Footer>
      <Inline space="related" alignY="center">
        <Button variant="primary">Request booking</Button>
        <Button>Save venue</Button>
      </Inline>
    </Card.Footer>
  </Card>
);

// Ticket sale
// ---------------
// The ticket tiers are invented for this card. The events list only stores one
// price per event, which is the standard tier here.
const saleEvent = events.find(({ id }) => id === '1')!;
const tiers = [
  { id: 'standard', label: 'Standard', price: saleEvent.price },
  { id: 'reduced', label: 'Reduced', price: saleEvent.price - 6 },
  { id: 'front', label: 'Front row', price: saleEvent.price + 16 },
];

export const TicketSaleCard = () => {
  const [tier, setTier] = useState('standard');
  const [quantity, setQuantity] = useState(2);
  const price = tiers.find(({ id }) => id === tier)!.price;
  const count = Number.isNaN(quantity) ? 0 : quantity;

  return (
    <Card headingLevel={2} stretch>
      <Card.Header>
        <Title>{saleEvent.name}</Title>
        <Description>
          {saleEvent.venue} · <NumericFormat value={saleEvent.reservations} />{' '}
          of <NumericFormat value={saleEvent.capacity} /> sold
        </Description>
      </Card.Header>
      <Card.Content>
        <Stack space="regular">
          <Radio.Group label="Ticket" value={tier} onChange={setTier}>
            {tiers.map(({ id, label, price }) => (
              <Radio
                key={id}
                value={id}
                disabled={id === 'front'}
                addon={id === 'front' ? <Badge>Sold out</Badge> : undefined}
              >
                {label} ·{' '}
                <NumericFormat value={price} style="currency" currency="EUR" />
              </Radio>
            ))}
          </Radio.Group>
          <NumberField
            label="Quantity"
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
                value={price * count}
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

// Event setup
// ---------------
const draftEvent = events.find(({ id }) => id === '6')!;
const genres = [
  { id: 'poetry', label: 'Poetry' },
  { id: 'spoken-word', label: 'Spoken word' },
  { id: 'comedy', label: 'Comedy' },
  { id: 'theatre', label: 'Theatre' },
  { id: 'music', label: 'Live music' },
];

export const EventSetupCard = () => {
  const { addToast } = useToast();
  return (
    <Card headingLevel={2} stretch>
      <Card.Header>
        <Inline alignX="between" alignY="center">
          <Title>Event details</Title>
          <Badge variant="info">Draft</Badge>
        </Inline>
        <Description>Not visible in the ticket shop yet.</Description>
      </Card.Header>
      <Card.Content>
        <Stack space="regular">
          <TextField label="Event name" defaultValue={draftEvent.name} />
          <Inline space="related" alignY="top">
            <DatePicker
              label="Date"
              width={44}
              defaultValue={toCalendarDate(daysFromNow(12))}
            />
            <TimeField
              label="Doors open"
              width={28}
              defaultValue={new Time(19, 30)}
            />
          </Inline>
          <Select label="Venue" defaultValue="7">
            {venues.map(({ id, name }) => (
              <Select.Option key={id} id={id}>
                {name}
              </Select.Option>
            ))}
          </Select>
          <ComboBox
            label="Organiser"
            defaultSelectedKey="encore"
            menuTrigger="focus"
            description="Gets the questions guests send about this event."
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
          <TagField label="Genres" defaultValue={['poetry', 'spoken-word']}>
            {genres.map(genre => (
              <TagField.Option key={genre.id} id={genre.id}>
                {genre.label}
              </TagField.Option>
            ))}
          </TagField>
          <FileField
            label="Cover image"
            accept={['image/png', 'image/jpeg']}
            description="PNG or JPG, at least 1600 px wide."
          />
          <Checkbox
            label="Free entry for guests under 16"
            description="Shown as a note in the ticket shop."
          />
          <SectionMessage variant="info">
            <SectionMessage.Title>Ready to publish</SectionMessage.Title>
            <SectionMessage.Content>
              Ticket sales start as soon as you publish.
            </SectionMessage.Content>
          </SectionMessage>
        </Stack>
      </Card.Content>
      <Card.Footer>
        <Inline space="related" alignY="center">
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
          <Button>Save draft</Button>
        </Inline>
      </Card.Footer>
    </Card>
  );
};

// Upcoming events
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

// Invented for this card, in the same world as `lib/data/events.ts`. The
// events list only knows Draft, On sale and Archived, so these stay out of it.
const upcoming: {
  id: string;
  name: string;
  venue: string;
  inDays: number;
  state: keyof typeof eventState;
}[] = [
  {
    id: 'u1',
    name: 'Harbour Lights Festival',
    venue: 'Harborfront Promenade',
    inDays: 3,
    state: 'onSale',
  },
  {
    id: 'u2',
    name: 'Late Night Laughs',
    venue: 'Shakytown Comedy Club',
    inDays: 6,
    state: 'fewLeft',
  },
  {
    id: 'u3',
    name: 'Barn Dance Revival',
    venue: 'Oak Ridge Barn',
    inDays: 9,
    state: 'soldOut',
  },
  {
    id: 'u4',
    name: 'Pavilion Sunset Sessions',
    venue: 'Hillcrest Open Pavilion',
    inDays: 15,
    state: 'draft',
  },
  {
    id: 'u5',
    name: 'Lawn Opera Picnic',
    venue: 'Bloomfield Garden Lawn',
    inDays: 22,
    state: 'cancelled',
  },
];

export const UpcomingEventsCard = () => (
  <Card headingLevel={2} stretch>
    <Card.Header>
      <Title>Upcoming events</Title>
      <Description>Next 30 days</Description>
    </Card.Header>
    <Card.Content>
      <Stack space="regular">
        {upcoming.map(({ id, name, venue, inDays, state }) => {
          const { label, variant } = eventState[state];
          return (
            <Inline key={id} alignX="between" alignY="center" noWrap>
              <Stack space="tight">
                <Inline space="related" alignY="center">
                  <Text weight="medium">{name}</Text>
                  <Badge variant={variant}>{label}</Badge>
                </Inline>
                <Text variant="muted" fontSize="sm">
                  <DateFormat value={daysFromNow(inDays)} dateStyle="medium" />{' '}
                  · {venue}
                </Text>
              </Stack>
              <ActionMenu aria-label={`Actions for ${name}`}>
                <ActionMenu.Item id="edit">
                  <Pencil /> Edit
                </ActionMenu.Item>
                <ActionMenu.Item id="duplicate">
                  <Copy /> Duplicate
                </ActionMenu.Item>
                <ActionMenu.Item id="share">
                  <Share2 /> Share
                </ActionMenu.Item>
                <ActionMenu.Item id="calendar">
                  <CalendarPlus /> Add to calendar
                </ActionMenu.Item>
                <ActionMenu.Item id="delete" variant="destructive">
                  <Trash2 /> Delete event
                </ActionMenu.Item>
              </ActionMenu>
            </Inline>
          );
        })}
      </Stack>
    </Card.Content>
  </Card>
);

// Notifications
// ---------------
export const NotificationsCard = () => (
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
        <Switch
          label="Guest questions"
          description="When a guest writes to the organiser."
          defaultSelected
        />
      </Stack>
    </Card.Content>
  </Card>
);

// Files
// ---------------
export const FilesCard = () => (
  <Card headingLevel={2} stretch>
    <Card.Header>
      <Title>Files</Title>
      <Description>Shared with everyone at Riverside Events.</Description>
    </Card.Header>
    <Card.Content>
      <Stack space="regular">
        {uploads.slice(0, 3).map(file => (
          <Inline key={file.id} alignX="between" alignY="center" noWrap>
            <Inline space="related" alignY="center" noWrap>
              <FileText />
              <Stack>
                <Text weight="medium">{file.name}</Text>
                <Text variant="muted" fontSize="sm">
                  {file.detail}
                </Text>
              </Stack>
            </Inline>
            <IconButton aria-label={`Download ${file.name}`}>
              <Download />
            </IconButton>
          </Inline>
        ))}
      </Stack>
    </Card.Content>
    <Card.Footer>
      <Button>
        <Upload /> Upload file
      </Button>
    </Card.Footer>
  </Card>
);
