'use client';

import { venues } from '@/lib/data/venues';
import { useState } from 'react';
import type { Key } from '@react-types/shared';
import {
  Checkbox,
  ComboBox,
  Description,
  Inline,
  Link,
  NumberField,
  NumericFormat,
  Panel,
  Select,
  Stack,
  Text,
  TextField,
  TextValue,
  Title,
} from '@marigold/components';

// Most events take place at a venue the organiser already uses, so the venue
// is a choice from that list. The address form is only for a venue that is
// not in it yet, behind "New venue".
export const LocationSettings = () => {
  const [venueId, setVenueId] = useState<Key | null>(null);
  const venue = venues.find(v => v.id === venueId);

  return (
    <Panel size="form">
      <Panel.Header>
        <Title>Venue</Title>
        <Description>
          Shown on the event page, tickets and confirmation emails.
        </Description>
      </Panel.Header>
      <Panel.Content>
        <Stack space="regular">
          <Stack space="tight">
            {/* `value`/`onChange` hold the typed text in Marigold's ComboBox,
                so the chosen venue is read through react-aria's selection
                props, as the ComboBox docs do. */}
            <ComboBox
              label="Venue"
              name="venue"
              placeholder="Search your venues"
              selectedKey={venueId}
              onSelectionChange={setVenueId}
              width={80}
            >
              {venues.map(v => (
                <ComboBox.Option key={v.id} id={v.id} textValue={v.name}>
                  <TextValue>{v.name}</TextValue>
                  <Description>{v.city}</Description>
                </ComboBox.Option>
              ))}
            </ComboBox>
            {venue && (
              <Text variant="muted" fontSize="sm">
                {venue.street}, {venue.postcode} {venue.city}. Up to{' '}
                <NumericFormat value={venue.capacity} /> guests.
              </Text>
            )}
          </Stack>
          <Inline space="related">
            <TextField label="Room or area" name="room" width={64} />
            <NumberField
              label="Maximum attendees"
              name="maxAttendees"
              description={
                venue ? (
                  <>
                    Leave empty to use the venue capacity of{' '}
                    <NumericFormat value={venue.capacity} />.
                  </>
                ) : (
                  'Leave empty for no limit.'
                )
              }
              hideStepper
              width={40}
            />
          </Inline>
        </Stack>
      </Panel.Content>
      <Panel.Collapsible>
        <Panel.CollapsibleHeader>
          <Title>New venue</Title>
          <Description>For a venue that is not in your list yet.</Description>
        </Panel.CollapsibleHeader>
        <Panel.CollapsibleContent>
          <Stack space="regular">
            <TextField label="Venue name" name="newVenueName" />
            <TextField label="Street" name="newVenueStreet" />
            <Inline space="related">
              <TextField label="Postcode" name="newVenuePostcode" width={20} />
              <TextField label="City" name="newVenueCity" width={44} />
            </Inline>
            <Select
              label="Country"
              name="newVenueCountry"
              defaultValue="us"
              width={48}
            >
              <Select.Option id="us">United States</Select.Option>
              <Select.Option id="ca">Canada</Select.Option>
              <Select.Option id="gb">United Kingdom</Select.Option>
              <Select.Option id="de">Germany</Select.Option>
            </Select>
            {/* Accessibility belongs to the venue, so it is recorded once
                with the venue rather than on every event. */}
            <Checkbox.Group
              label="Accessibility"
              name="newVenueAccessibility"
              orientation="horizontal"
            >
              <Checkbox value="step-free" label="Step-free access" />
              <Checkbox value="elevator" label="Elevator" />
              <Checkbox value="restrooms" label="Accessible restrooms" />
              <Checkbox value="hearing-loop" label="Hearing loop" />
              <Checkbox value="sign-language" label="Sign language" />
            </Checkbox.Group>
            <TextField
              label="Accessibility notes"
              name="newVenueAccessibilityNotes"
              description="Anything the options above do not cover, such as accessible parking."
            />
          </Stack>
        </Panel.CollapsibleContent>
      </Panel.Collapsible>
      <Panel.Collapsible>
        <Panel.CollapsibleHeader>
          <Title>Online access</Title>
          <Description>For a hybrid or online-only event.</Description>
        </Panel.CollapsibleHeader>
        <Panel.CollapsibleContent>
          <Stack space="tight">
            <TextField
              label="Meeting link"
              name="meetingLink"
              type="url"
              description="Sent to attendees in the confirmation email."
            />
            <Link href="#" size="small">
              Test meeting link
            </Link>
          </Stack>
        </Panel.CollapsibleContent>
      </Panel.Collapsible>
    </Panel>
  );
};
