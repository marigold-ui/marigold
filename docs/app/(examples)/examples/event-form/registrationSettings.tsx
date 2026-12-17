'use client';

import {
  Badge,
  Checkbox,
  Description,
  FileField,
  Inline,
  NumberField,
  Panel,
  Select,
  Stack,
  Switch,
  TextField,
  Title,
} from '@marigold/components';

export const RegistrationSettings = () => (
  <>
    <Panel size="form">
      <Panel.Header>
        <Title>Tickets and pricing</Title>
        <Description>The price and how registration works.</Description>
      </Panel.Header>
      <Panel.Content>
        <Stack space="regular">
          <Inline space="related">
            <NumberField
              label="Ticket price"
              name="price"
              description="Leave empty for a free event."
              hideStepper
              minValue={0}
              width={32}
            />
            <Select
              label="Currency"
              name="currency"
              defaultValue="EUR"
              width={24}
            >
              <Select.Option id="EUR">EUR</Select.Option>
              <Select.Option id="USD">USD</Select.Option>
              <Select.Option id="GBP">GBP</Select.Option>
              <Select.Option id="CHF">CHF</Select.Option>
              <Select.Option id="CAD">CAD</Select.Option>
            </Select>
          </Inline>
          <Checkbox
            label="Enable early bird pricing"
            name="earlyBird"
            addon={<Badge variant="master">Master</Badge>}
          />
        </Stack>
      </Panel.Content>
      <Panel.Collapsible>
        <Panel.CollapsibleHeader>
          <Title>Registration overrides</Title>
          <Description>
            Inherited from your event settings. Change them only if this event
            needs something different.
          </Description>
        </Panel.CollapsibleHeader>
        <Panel.CollapsibleContent>
          <Stack space="regular">
            <Switch
              variant="settings"
              name="approval"
              label="Approve each registration by hand"
            />
            <Switch
              variant="settings"
              name="confirmationEmails"
              label="Send confirmation emails"
              defaultSelected
            />
            <Switch
              variant="settings"
              name="waitlist"
              label="Open a waitlist when the event is full"
            />
            <TextField
              label="Contact email"
              name="registrationEmail"
              type="email"
              defaultValue="info@example.com"
              errorMessage="Enter a valid email address."
              width={80}
            />
          </Stack>
        </Panel.CollapsibleContent>
      </Panel.Collapsible>
    </Panel>

    <Panel size="form">
      <Panel.Header>
        <Title>Documents and terms</Title>
        <Description>
          The terms attendees agree to when they register.
        </Description>
      </Panel.Header>
      <Panel.Content>
        <TextField
          label="Terms and conditions URL"
          name="termsUrl"
          type="url"
          defaultValue="https://example.com/terms"
          description="From your event settings. Change it if this event has its own terms."
          errorMessage="Enter a full URL, such as https://example.com/terms."
        />
      </Panel.Content>
      <Panel.Collapsible>
        <Panel.CollapsibleHeader>
          <Title>Registration document</Title>
          <Description>
            A PDF attendees receive with their confirmation.
          </Description>
        </Panel.CollapsibleHeader>
        <Panel.CollapsibleContent>
          <FileField
            label="Registration document"
            name="document"
            accept={['.pdf']}
          />
        </Panel.CollapsibleContent>
      </Panel.Collapsible>
    </Panel>
  </>
);
