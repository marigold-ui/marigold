import { DataList, Panel, Title } from '@marigold/components';

export default () => (
  <Panel>
    <Panel.Header>
      <Title>Event team</Title>
    </Panel.Header>
    <Panel.Content>
      <DataList>
        <DataList.Item>
          <DataList.Label>Organisers</DataList.Label>
          <DataList.Value>Jana Weber</DataList.Value>
          <DataList.Value>Tom Klein</DataList.Value>
          <DataList.Value>Aylin Demir</DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Box office</DataList.Label>
          <DataList.Value>+49 761 000</DataList.Value>
        </DataList.Item>
      </DataList>
    </Panel.Content>
  </Panel>
);
