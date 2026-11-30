'use client';

import { Columns, Description, Page, Stack, Title } from '@marigold/components';
import {
  EventSetupCard,
  FilesCard,
  NotificationsCard,
  TicketSaleCard,
  UpcomingEventsCard,
  VenueCard,
} from './scenes';

// Three columns that stack their cards, so each card is only as tall as its
// content. Below 1000px the columns collapse into one.
const MoodBoardPage = () => (
  <Page>
    <Page.Header>
      <Title>Mood board</Title>
      <Description>Components as they appear in Reservix apps.</Description>
    </Page.Header>
    <Page.Content>
      <Columns columns={[1, 1, 1]} space="regular" collapseAt="1000px">
        <Stack space="regular">
          <VenueCard />
          <TicketSaleCard />
        </Stack>
        <Stack space="regular">
          <EventSetupCard />
        </Stack>
        <Stack space="regular">
          <UpcomingEventsCard />
          <NotificationsCard />
          <FilesCard />
        </Stack>
      </Columns>
    </Page.Content>
  </Page>
);

export default MoodBoardPage;
