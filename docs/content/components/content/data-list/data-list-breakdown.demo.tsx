import { DataList, NumericFormat, Panel, Title } from '@marigold/components';

const fees = [
  { label: 'Ticket price', amount: 1240, color: 'bg-primary' },
  { label: 'Booking fee', amount: 86.8, color: 'bg-info-accent' },
  { label: 'Resale fee', amount: 12.4, color: 'bg-warning-accent' },
];

export default () => (
  <Panel>
    <Panel.Header>
      <Title>Fee composition</Title>
    </Panel.Header>
    <Panel.Content>
      <DataList>
        {fees.map(fee => (
          <DataList.Item key={fee.label}>
            <DataList.Label>
              <span
                aria-hidden="true"
                className={`mr-2 inline-block size-2 rounded-full ${fee.color}`}
              />
              {fee.label}
            </DataList.Label>
            <DataList.Value>
              <NumericFormat
                style="currency"
                currency="EUR"
                value={fee.amount}
              />
            </DataList.Value>
          </DataList.Item>
        ))}
      </DataList>
    </Panel.Content>
  </Panel>
);
