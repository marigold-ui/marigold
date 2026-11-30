'use client';

import { Description, Page, Tiles, Title } from '@marigold/components';
import {
  ActionsScene,
  DateScene,
  EventStatusScene,
  FeedbackScene,
  NotificationsScene,
  OrganiserScene,
  TagsScene,
  TicketSaleScene,
  UploadScene,
  VenueScene,
} from './scenes';

const MoodBoardPage = () => (
  <Page>
    <Page.Header>
      <Title>Mood board</Title>
      <Description>Components as they appear in Reservix apps.</Description>
    </Page.Header>
    <Page.Content space="group">
      <Tiles tilesWidth="340px" stretch space="regular">
        <VenueScene />
        <EventStatusScene />
        <TicketSaleScene />
        <OrganiserScene />
        <DateScene />
        <UploadScene />
        <NotificationsScene />
        <FeedbackScene />
        <ActionsScene />
        <TagsScene />
      </Tiles>
    </Page.Content>
  </Page>
);

export default MoodBoardPage;
