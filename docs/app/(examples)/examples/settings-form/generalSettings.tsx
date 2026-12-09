'use client';

import { eventTypes } from '@/lib/data/eventTypes';
import {
  Button,
  Checkbox,
  Description,
  Form,
  Panel,
  Radio,
  Select,
  Stack,
  TextArea,
  TextField,
  TextValue,
  Title,
} from '@marigold/components';
import { useSavedToast } from './useSavedToast';

export const GeneralSettings = () => {
  const showSavedToast = useSavedToast();

  return (
    <Form
      onSubmit={e => {
        e.preventDefault();
        showSavedToast('Event defaults');
      }}
    >
      <Panel size="form">
        <Panel.Header>
          <Title>Event defaults</Title>
        </Panel.Header>
        <Panel.Content>
          <Stack space="regular">
            <TextField
              label="Organization name"
              defaultValue="Riverside Events GmbH"
              description="Shown on tickets, invoices and event pages."
              width={80}
            />
            <TextField
              label="Event name prefix"
              defaultValue="Riverside"
              description="Added in front of every new event name."
              width={56}
            />
            <Select label="Event type" defaultValue="conference" width={64}>
              {eventTypes.map(type => (
                <Select.Option
                  key={type.id}
                  id={type.id}
                  textValue={type.label}
                >
                  <TextValue>{type.label}</TextValue>
                  <Description>{type.description}</Description>
                </Select.Option>
              ))}
            </Select>
            <Select label="Language" defaultValue="de" width={44}>
              <Select.Option id="de">German</Select.Option>
              <Select.Option id="en">English</Select.Option>
              <Select.Option id="fr">French</Select.Option>
            </Select>
            <Select label="Time zone" defaultValue="europe-berlin" width={44}>
              <Select.Option id="europe-berlin">Europe/Berlin</Select.Option>
              <Select.Option id="europe-zurich">Europe/Zurich</Select.Option>
              <Select.Option id="europe-vienna">Europe/Vienna</Select.Option>
              <Select.Option id="europe-london">Europe/London</Select.Option>
            </Select>
            <TextArea
              label="Footer text"
              defaultValue="Powered by Riverside Events. For questions, contact info@example.com."
              description="Shown at the bottom of event pages and confirmation emails."
              rows={2}
            />
          </Stack>
        </Panel.Content>
        <Panel.Collapsible>
          <Panel.CollapsibleHeader>
            <Title>Visibility and links</Title>
            <Description>
              Date format, visibility and search engines.
            </Description>
          </Panel.CollapsibleHeader>
          <Panel.CollapsibleContent>
            <Stack space="regular">
              <Select label="Date format" defaultValue="dd-mm-yyyy" width={44}>
                <Select.Option id="dd-mm-yyyy">DD.MM.YYYY</Select.Option>
                <Select.Option id="mm-dd-yyyy">MM/DD/YYYY</Select.Option>
                <Select.Option id="yyyy-mm-dd">YYYY-MM-DD</Select.Option>
              </Select>
              <Radio.Group
                label="Visibility"
                defaultValue="public"
                description="Private events need a direct link. Unlisted events open from a link but stay out of search and listings."
              >
                <Radio value="public">Public</Radio>
                <Radio value="private">Private</Radio>
                <Radio value="unlisted">Unlisted</Radio>
              </Radio.Group>
              <TextField
                label="URL prefix"
                defaultValue="riverside"
                description="Used in event links, e.g. example.com/riverside-summer-fest."
                width={56}
              />
              <Checkbox
                label="Let search engines list public events"
                defaultChecked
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
