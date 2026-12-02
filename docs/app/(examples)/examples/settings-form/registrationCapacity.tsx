'use client';

import {
  Button,
  Checkbox,
  Description,
  Form,
  NumberField,
  Panel,
  Stack,
  TextField,
  Title,
} from '@marigold/components';
import { useSavedToast } from './useSavedToast';

export const RegistrationCapacity = () => {
  const showSavedToast = useSavedToast();

  return (
    <Form
      onSubmit={e => {
        e.preventDefault();
        showSavedToast('Registration and capacity');
      }}
    >
      <Panel size="form">
        <Panel.Header>
          <Title>Registration and capacity</Title>
        </Panel.Header>
        <Panel.Content>
          <Stack space="regular">
            <NumberField
              label="Maximum attendees"
              defaultValue={500}
              minValue={1}
              description="Registration stops at this number unless the waitlist is on."
              width={44}
            />
            <Checkbox label="Open a waitlist when an event is full" />
            <Checkbox
              label="Approve each registration"
              description="Attendees get their confirmation only after you approve them."
            />
            <Checkbox defaultChecked label="Send confirmation emails" />
          </Stack>
        </Panel.Content>
        <Panel.Collapsible>
          <Panel.CollapsibleHeader>
            <Title>Booking policies</Title>
            <Description>
              Registration deadline, cancellations and terms.
            </Description>
          </Panel.CollapsibleHeader>
          <Panel.CollapsibleContent>
            <Stack space="regular">
              <NumberField
                label="Registration closes"
                defaultValue={2}
                minValue={0}
                formatOptions={{
                  style: 'unit',
                  unit: 'hour',
                  unitDisplay: 'long',
                }}
                description="Before the event starts."
                width={44}
              />
              <NumberField
                label="Free cancellation until"
                defaultValue={7}
                minValue={0}
                formatOptions={{
                  style: 'unit',
                  unit: 'day',
                  unitDisplay: 'long',
                }}
                description="Before the event starts."
                width={44}
              />
              <TextField
                label="Terms and conditions"
                type="url"
                defaultValue="https://example.com/terms"
                description="Attendees accept these before they book."
                width={80}
              />
              <TextField
                label="Confirmation message"
                description="Shown after a successful registration."
              />
            </Stack>
          </Panel.CollapsibleContent>
        </Panel.Collapsible>
        <Panel.Footer>
          <Button variant="primary" type="submit">
            Save changes
          </Button>
        </Panel.Footer>
      </Panel>
    </Form>
  );
};
