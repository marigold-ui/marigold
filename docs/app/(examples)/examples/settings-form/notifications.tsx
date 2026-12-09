'use client';

import {
  Button,
  Checkbox,
  Description,
  Form,
  Inline,
  NumberField,
  Panel,
  Select,
  Stack,
  TextField,
  TextValue,
  Title,
} from '@marigold/components';
import { useSavedToast } from './useSavedToast';

export const Notifications = () => {
  const showSavedToast = useSavedToast();

  return (
    <Form
      onSubmit={e => {
        e.preventDefault();
        showSavedToast('Email notifications');
      }}
    >
      <Panel size="form">
        <Panel.Header>
          <Title>Email notifications</Title>
          <Description>
            An event can override these on its own settings page.
          </Description>
        </Panel.Header>
        <Panel.Content>
          <Stack space="regular">
            {/* First, because it overrides everything below it. */}
            <Checkbox
              label="Pause all notifications"
              description="Nothing is sent while paused, and nothing is sent later."
            />
            <Select
              label="Delivery"
              defaultValue="daily"
              description="Failed payments are always sent right away."
              width={64}
            >
              <Select.Option id="realtime" textValue="Immediately">
                <TextValue>Immediately</TextValue>
                <Description>One email for each activity</Description>
              </Select.Option>
              <Select.Option id="daily" textValue="Daily digest">
                <TextValue>Daily digest</TextValue>
                <Description>One email every morning</Description>
              </Select.Option>
              <Select.Option id="weekly" textValue="Weekly digest">
                <TextValue>Weekly digest</TextValue>
                <Description>One email every Monday</Description>
              </Select.Option>
            </Select>
            <Checkbox.Group
              label="Notify me about"
              defaultValue={['registrations', 'payments', 'capacity']}
            >
              <Checkbox value="registrations" label="New registrations" />
              <Checkbox
                value="cancellations"
                label="Cancellations and refunds"
              />
              <Checkbox value="waitlist" label="Waitlist changes" />
              <Checkbox value="payments" label="Payments received" />
              <Checkbox
                value="capacity"
                label="Capacity warnings"
                description="When an event is 90% full."
              />
              <Checkbox value="reviews" label="Attendee feedback" />
            </Checkbox.Group>
            <TextField
              label="Send a copy to"
              type="email"
              description="For example a shared inbox like events@example.com."
              width={80}
            />
          </Stack>
        </Panel.Content>
        <Panel.Collapsible>
          <Panel.CollapsibleHeader>
            <Title>Quiet hours</Title>
            <Description>
              Hold digests overnight. Urgent alerts still arrive right away.
            </Description>
          </Panel.CollapsibleHeader>
          <Panel.CollapsibleContent>
            <Stack space="regular">
              <Checkbox label="Use quiet hours" defaultChecked />
              <Inline space="related">
                <Select label="From" defaultValue="22:00" width={44}>
                  <Select.Option id="20:00">20:00</Select.Option>
                  <Select.Option id="21:00">21:00</Select.Option>
                  <Select.Option id="22:00">22:00</Select.Option>
                  <Select.Option id="23:00">23:00</Select.Option>
                </Select>
                <Select label="Until" defaultValue="08:00" width={44}>
                  <Select.Option id="06:00">06:00</Select.Option>
                  <Select.Option id="07:00">07:00</Select.Option>
                  <Select.Option id="08:00">08:00</Select.Option>
                  <Select.Option id="09:00">09:00</Select.Option>
                </Select>
              </Inline>
              <NumberField
                label="Urgent above"
                defaultValue={50}
                minValue={1}
                description="Events with more registrations than this send capacity warnings during quiet hours too."
                width={44}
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
