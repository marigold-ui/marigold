import { Badge, DataList, Panel, Title } from '@marigold/components';

export default () => (
  <Panel>
    <Panel.Header>
      <Title>Subscription</Title>
    </Panel.Header>
    <Panel.Content>
      <DataList>
        <DataList.Item>
          <DataList.Label>Plan</DataList.Label>
          <DataList.Value>Pro, yearly</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Users</DataList.Label>
          <DataList.Value>18 of 25</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Next invoice</DataList.Label>
          <DataList.Value>1 Jan 2027</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Support</DataList.Label>
          <DataList.Value>
            <Badge variant="success">Priority</Badge>
          </DataList.Value>
        </DataList.Item>
      </DataList>
    </Panel.Content>
  </Panel>
);
