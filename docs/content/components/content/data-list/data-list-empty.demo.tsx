import {
  Badge,
  DataList,
  DateFormat,
  Panel,
  Text,
  Title,
  VisuallyHidden,
} from '@marigold/components';

// A draft event: it has no venue yet and no presale.
const event = {
  status: 'Draft',
  category: 'Culinary',
  start: new Date('2026-12-11T18:30:00Z'),
  venue: null as null | string,
  presale: null as null | { start: Date; end: Date },
  contact: 'Tobias Okafor',
};

const NotSet = () => (
  <>
    <span aria-hidden="true">—</span>
    <VisuallyHidden>Not set</VisuallyHidden>
  </>
);

export default () => (
  <div className="max-w-md">
    <Panel>
      <Panel.Header>
        <Title>Jazz & Tapas Evening</Title>
      </Panel.Header>
      <Panel.Content>
        <DataList>
          <DataList.Item>
            <DataList.Label>Status</DataList.Label>
            <DataList.Value>
              <Badge variant="info">{event.status}</Badge>
            </DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Category</DataList.Label>
            <DataList.Value>{event.category}</DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Start</DataList.Label>
            <DataList.Value>
              <DateFormat
                value={event.start}
                dateStyle="medium"
                timeStyle="short"
                timeZone="UTC"
              />
            </DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Venue</DataList.Label>
            <DataList.Value>{event.venue ?? <NotSet />}</DataList.Value>
          </DataList.Item>
          {event.presale && (
            <DataList.Item>
              <DataList.Label>Presale</DataList.Label>
              <DataList.Value>
                <DateFormat
                  value={event.presale.start}
                  dateStyle="medium"
                  timeZone="UTC"
                />
                {' – '}
                <DateFormat
                  value={event.presale.end}
                  dateStyle="medium"
                  timeZone="UTC"
                />
              </DataList.Value>
            </DataList.Item>
          )}
          <DataList.Item>
            <DataList.Label>Contact</DataList.Label>
            <DataList.Value>
              <Text>{event.contact}</Text>
            </DataList.Value>
          </DataList.Item>
        </DataList>
      </Panel.Content>
    </Panel>
  </div>
);
