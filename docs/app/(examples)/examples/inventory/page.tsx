'use client';

import { Description, Page, Title } from '@marigold/components';
import { ContactTiles } from './ContactTiles';
import { Inventory } from './Inventory';
import { Settings } from './Settings';
import { UserTable } from './UserTable';

// A summary of components rather than a single pattern: many of them side by
// side, to get a feel for an app built with Marigold and to spot one that
// does not fit with the others.
const InventoryPage = () => (
  <Page>
    <Page.Header>
      <Title>Component inventory</Title>
      <Description>
        Many Marigold components side by side, to get a feel for an app built
        with them and to spot any that do not fit with the rest.
      </Description>
    </Page.Header>
    <Page.Content space="section">
      <Inventory />
      <Settings />
      <UserTable />
      <ContactTiles />
    </Page.Content>
  </Page>
);

export default InventoryPage;
