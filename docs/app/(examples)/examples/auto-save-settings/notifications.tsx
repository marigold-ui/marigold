'use client';

import { Panel, Select, Stack, Switch, Title } from '@marigold/components';
import { saveSetting } from './mockSave';
import { useAutoSave } from './useAutoSave';

export const Notifications = () => {
  const email = useAutoSave(true, 'Booking activity', value =>
    saveSetting('notifications.bookings', value)
  );
  const weekly = useAutoSave(true, 'Weekly report', value =>
    saveSetting('notifications.weeklyReport', value)
  );
  const product = useAutoSave(false, 'Product news', value =>
    saveSetting('notifications.productNews', value)
  );
  const language = useAutoSave('en', 'Email language', value =>
    saveSetting('notifications.language', value)
  );

  return (
    <Panel size="form">
      <Panel.Header>
        <Title>Notifications</Title>
      </Panel.Header>
      <Panel.Content>
        <Stack space="regular">
          <Switch
            variant="settings"
            label="Booking activity"
            description="An email when an attendee books, cancels or writes to you."
            selected={email.value}
            onChange={email.onChange}
          />
          <Switch
            variant="settings"
            label="Weekly report"
            description="Registrations, revenue and waitlist changes, every Monday."
            selected={weekly.value}
            onChange={weekly.onChange}
          />
          <Switch
            variant="settings"
            label="Product news"
            description="New features, a few times a year."
            selected={product.value}
            onChange={product.onChange}
          />
          <Select
            label="Email language"
            width={44}
            value={language.value}
            onChange={next => {
              if (next !== null) language.onChange(String(next));
            }}
          >
            <Select.Option id="en">English</Select.Option>
            <Select.Option id="de">German</Select.Option>
            <Select.Option id="fr">French</Select.Option>
          </Select>
        </Stack>
      </Panel.Content>
    </Panel>
  );
};
