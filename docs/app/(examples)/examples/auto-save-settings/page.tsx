'use client';

import { Description, Page, Title } from '@marigold/components';
import { Notifications } from './notifications';
import { Privacy } from './privacy';

const AutoSaveSettingsPage = () => (
  <Page>
    <Page.Header>
      <Title>Notifications and privacy</Title>
      <Description>
        Changes save automatically. If a change cannot be saved, the setting
        returns to its previous value.
      </Description>
    </Page.Header>
    <Notifications />
    <Privacy />
  </Page>
);

export default AutoSaveSettingsPage;
