'use client';

import {
  Description,
  Panel,
  Stack,
  Switch,
  TagField,
  Title,
} from '@marigold/components';

// Invented partner organisations in the same world as the mocked venues.
interface Partner {
  id: string;
  name: string;
}

const partners: Partner[] = [
  { id: 'laughville-arts', name: 'Laughville Arts Council' },
  { id: 'laughville-city', name: 'City of Laughville' },
  { id: 'shakytown-players', name: 'Shakytown Players' },
  { id: 'port-funsies-college', name: 'Port Funsies College' },
  { id: 'hee-haw-utilities', name: 'Hee-Haw City Utilities' },
  { id: 'culture-exchange', name: 'Riverside Culture Exchange' },
  { id: 'harborfront-assoc', name: 'Harborfront Merchants Association' },
];

// The organisation's default partners, pre-selected on every new event.
const defaultPartners = ['laughville-arts', 'laughville-city'];

export const CoPresenters = () => (
  <Panel size="form">
    <Panel.Header>
      <Title>Co-presenters</Title>
      <Description>
        Partner organizations credited after you on the event page and tickets.
        Your default partners are already added.
      </Description>
    </Panel.Header>
    <Panel.Content>
      <Stack space="regular">
        <TagField
          label="Partner organizations"
          name="partners"
          placeholder="Search partners"
          items={partners}
          defaultValue={defaultPartners}
          width="full"
        >
          {(partner: Partner) => (
            <TagField.Option id={partner.id} textValue={partner.name}>
              {partner.name}
            </TagField.Option>
          )}
        </TagField>
        <Switch
          name="showPartners"
          label="Show co-presenters on the event page"
          defaultSelected
        />
      </Stack>
    </Panel.Content>
  </Panel>
);
