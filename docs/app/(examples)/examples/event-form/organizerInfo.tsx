'use client';

import {
  Description,
  Inline,
  Panel,
  Select,
  Stack,
  Switch,
  TextArea,
  TextField,
  Title,
} from '@marigold/components';

export const OrganizerInfo = () => (
  <Panel size="form">
    <Panel.Header>
      <Title>Organizer</Title>
      <Description>
        Pre-filled from your organization settings. Changes apply to this event
        only.
      </Description>
    </Panel.Header>
    <Panel.Content>
      <Stack space="regular">
        <TextField
          label="Organization"
          name="organization"
          defaultValue="Riverside Events GmbH"
          width={80}
        />
        <Inline space="related">
          <TextField
            label="Email"
            name="email"
            type="email"
            defaultValue="info@example.com"
            width={72}
            required
            errorMessage="Enter a valid email address."
          />
          <TextField
            label="Phone"
            name="phone"
            type="tel"
            // Reserved for fiction by the Bundesnetzagentur (030 23125 000-999).
            defaultValue="+49 30 23125 080"
            width={56}
          />
        </Inline>
        <Switch
          label="Show the organizer profile on the event page"
          name="showProfile"
        />
      </Stack>
    </Panel.Content>
    <Panel.Collapsible>
      <Panel.CollapsibleHeader>
        <Title>Contact person</Title>
        <Description>Someone attendees can ask on the day.</Description>
      </Panel.CollapsibleHeader>
      <Panel.CollapsibleContent>
        <Stack space="regular">
          <Inline space="related">
            <TextField label="First name" name="contactFirstName" width={64} />
            <TextField label="Last name" name="contactLastName" width={64} />
          </Inline>
          <TextField label="Job title" name="contactJobTitle" width={64} />
          <TextArea
            label="Bio"
            name="bio"
            defaultValue="Riverside Events produces conferences, workshops, and festivals across the DACH region since 2011."
            description="Shown on the event page when the organizer profile is shown."
            rows={3}
          />
        </Stack>
      </Panel.CollapsibleContent>
    </Panel.Collapsible>
    <Panel.Collapsible>
      <Panel.CollapsibleHeader>
        <Title>Contact preferences</Title>
      </Panel.CollapsibleHeader>
      <Panel.CollapsibleContent>
        <Stack space="regular">
          <Switch
            variant="settings"
            name="allowContact"
            label="Let attendees contact the organizer"
          />
          <Switch
            variant="settings"
            name="contactInConfirmation"
            label="Include the organizer's contact details in confirmation emails"
          />
          <Select
            label="Preferred contact method"
            name="contactMethod"
            defaultValue="email"
            width={48}
          >
            <Select.Option id="email">Email</Select.Option>
            <Select.Option id="phone">Phone</Select.Option>
            <Select.Option id="both">Email and phone</Select.Option>
          </Select>
          <TextField
            label="Alternative contact"
            name="alternativeContact"
            description="Someone to reach if the organizer is not available, such as a day-of coordinator."
          />
        </Stack>
      </Panel.CollapsibleContent>
    </Panel.Collapsible>
  </Panel>
);
