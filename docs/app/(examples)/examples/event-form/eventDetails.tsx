'use client';

import { eventTypes } from '@/lib/data/eventTypes';
import type { ReactNode } from 'react';
import {
  Badge,
  DatePicker,
  Description,
  Inline,
  Panel,
  Radio,
  Select,
  Stack,
  TextArea,
  TextField,
  TextValue,
  TimeField,
  Title,
} from '@marigold/components';

interface EventDetailsProps {
  /** Shown above the first field, e.g. the form's error summary. */
  notice?: ReactNode;
}

export const EventDetails = ({ notice }: EventDetailsProps) => (
  <Panel size="form">
    <Panel.Header>
      <Title>Event details</Title>
      <Description>
        Shown on the event page, tickets and confirmation emails.
      </Description>
    </Panel.Header>
    <Panel.Content>
      <Stack space="regular">
        {notice}
        <TextField
          label="Event name"
          name="name"
          required
          errorMessage="Enter a name for the event."
        />
        <TextArea
          label="Description"
          name="description"
          description="Shown on the event listing and in search results. Up to 300 characters read best."
          rows={4}
        />
        <Inline space="related">
          <DatePicker
            label="Start date"
            name="startDate"
            width={44}
            required
            errorMessage="Enter a start date."
          />
          <TimeField
            label="Start time"
            name="startTime"
            hourCycle={24}
            width={32}
          />
        </Inline>
        <Inline space="related">
          <DatePicker
            label="End date"
            name="endDate"
            description="Leave empty for a one-day event."
            width={44}
          />
          <TimeField
            label="End time"
            name="endTime"
            hourCycle={24}
            width={32}
          />
        </Inline>
        <Select
          label="Event type"
          name="type"
          defaultValue="conference"
          description="Your default event type. Change it if this event differs."
          width={64}
          required
          errorMessage="Choose an event type."
        >
          {eventTypes.map(type => (
            <Select.Option key={type.id} id={type.id} textValue={type.label}>
              <TextValue>{type.label}</TextValue>
              <Description>{type.description}</Description>
            </Select.Option>
          ))}
        </Select>
        {/* Admin-only: Reservix staff use it to find the event in support
            and billing tools. */}
        <TextField
          label="Internal reference"
          name="internalReference"
          addon={<Badge variant="admin">Admin</Badge>}
          width={56}
        />
      </Stack>
    </Panel.Content>
    <Panel.Collapsible>
      <Panel.CollapsibleHeader>
        <Title>Visibility and internal notes</Title>
      </Panel.CollapsibleHeader>
      <Panel.CollapsibleContent>
        <Stack space="regular">
          <Radio.Group
            label="Visibility"
            name="visibility"
            defaultValue="public"
            description="Public events appear in search and on your organizer page. Private events need a direct link. Unlisted events open from a link but stay out of listings."
          >
            <Radio value="public">Public</Radio>
            <Radio value="private">Private</Radio>
            <Radio value="unlisted">Unlisted</Radio>
          </Radio.Group>
          <TextField label="Event code" name="eventCode" width={40} />
          <TextArea label="Internal notes" name="internalNotes" rows={3} />
        </Stack>
      </Panel.CollapsibleContent>
    </Panel.Collapsible>
  </Panel>
);
