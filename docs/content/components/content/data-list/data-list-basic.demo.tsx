import {
  Badge,
  DataList,
  DateFormat,
  Link,
  Panel,
  Text,
  Title,
} from '@marigold/components';

export default () => (
  <div className="max-w-sm">
    <Panel>
      <Panel.Header>
        <Title>Order 2026-118734</Title>
      </Panel.Header>
      <Panel.Content>
        <DataList>
          <DataList.Item>
            <DataList.Label>Status</DataList.Label>
            <DataList.Value>
              <Badge variant="success">Paid</Badge>
            </DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Event</DataList.Label>
            <DataList.Value>
              <Link href="#event">Gospel Choir Concert</Link>
            </DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Purchased on</DataList.Label>
            <DataList.Value>
              <DateFormat
                value={new Date('2026-11-28T19:42:00Z')}
                dateStyle="medium"
                timeStyle="short"
                timeZone="UTC"
              />
            </DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Buyer</DataList.Label>
            <DataList.Value>
              <Text>Hannah White</Text>
              <Link href="mailto:hannah.white@example.com">
                hannah.white@example.com
              </Link>
            </DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Payment method</DataList.Label>
            <DataList.Value>
              <Text>SEPA direct debit</Text>
              <Text>DE89 3704 0044 0532 0130 00</Text>
            </DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Tickets</DataList.Label>
            <DataList.Value>2 × Standard</DataList.Value>
          </DataList.Item>
        </DataList>
      </Panel.Content>
    </Panel>
  </div>
);
