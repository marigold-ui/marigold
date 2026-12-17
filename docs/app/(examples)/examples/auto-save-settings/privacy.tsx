'use client';

import { Description, Panel, Stack, Switch, Title } from '@marigold/components';
import { saveSetting } from './mockSave';
import { useAutoSave } from './useAutoSave';

export const Privacy = () => {
  const profile = useAutoSave(true, 'Public organizer profile', value =>
    saveSetting('privacy.publicProfile', value)
  );
  const indexing = useAutoSave(true, 'Search engines', value =>
    saveSetting('privacy.indexing', value)
  );
  const analytics = useAutoSave(false, 'Usage data', value =>
    saveSetting('privacy.usageData', value)
  );

  return (
    <Panel size="form">
      <Panel.Header>
        <Title>Privacy</Title>
        <Description>What the public sees of Riverside Events.</Description>
      </Panel.Header>
      <Panel.Content>
        <Stack space="regular">
          <Switch
            variant="settings"
            label="Public organizer profile"
            description="Your name, bio and contact details on every event page."
            selected={profile.value}
            onChange={profile.onChange}
          />
          <Switch
            variant="settings"
            label="Search engines"
            description="Let search engines list your public event pages."
            selected={indexing.value}
            onChange={indexing.onChange}
          />
          <Switch
            variant="settings"
            label="Usage data"
            description="Share anonymous usage data to improve event recommendations."
            selected={analytics.value}
            onChange={analytics.onChange}
          />
        </Stack>
      </Panel.Content>
    </Panel>
  );
};
