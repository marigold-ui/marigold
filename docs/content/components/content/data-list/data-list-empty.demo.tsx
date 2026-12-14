import {
  DataList,
  DateFormat,
  Link,
  Panel,
  Title,
  VisuallyHidden,
} from '@marigold/components';

const event = {
  venue: 'Hillcrest Open Pavilion',
  doorsOpen: new Date('2026-12-12T18:00:00Z'),
  start: new Date('2026-12-12T19:00:00Z'),
  // No presale for this event, so its row is left out.
  presale: null as null | { start: Date; end: Date },
  promoter: null as null | string,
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
        <Title>Riverside Jazz Night</Title>
      </Panel.Header>
      <Panel.Content>
        <DataList>
          <DataList.Item>
            <DataList.Label>Venue</DataList.Label>
            <DataList.Value>
              <Link href="#venue">{event.venue}</Link>
            </DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Doors open</DataList.Label>
            <DataList.Value>
              <DateFormat
                value={event.doorsOpen}
                timeStyle="short"
                timeZone="UTC"
              />
            </DataList.Value>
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
            <DataList.Label>Promoter</DataList.Label>
            <DataList.Value>{event.promoter ?? <NotSet />}</DataList.Value>
          </DataList.Item>
        </DataList>
      </Panel.Content>
    </Panel>
  </div>
);
