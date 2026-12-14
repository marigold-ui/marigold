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
              <Text>Jana Weber</Text>
              <Link href="mailto:jana.weber@example.com">
                jana.weber@example.com
              </Link>
            </DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Payment method</DataList.Label>
            <DataList.Value>PayPal</DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>Tickets</DataList.Label>
            <DataList.Value>3</DataList.Value>
          </DataList.Item>
        </DataList>
      </Panel.Content>
    </Panel>
  </div>
);
