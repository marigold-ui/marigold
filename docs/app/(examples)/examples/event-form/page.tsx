'use client';

import { Description, Page, Title } from '@marigold/components';
import { EventForm } from './eventForm';

const FormPage = () => (
  <Page>
    <Page.Header>
      <Title>Create event</Title>
      <Description>
        Fields marked * are required. Save a draft to finish it later.
      </Description>
    </Page.Header>
    <EventForm />
  </Page>
);

export default FormPage;
