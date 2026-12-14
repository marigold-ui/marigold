import {
  ContextualHelp,
  DataList,
  NumericFormat,
  Panel,
  Title,
} from '@marigold/components';

const Amount = ({ value }: { value: number }) => (
  <NumericFormat style="currency" currency="EUR" value={value} />
);

const Marker = ({ color }: { color: string }) => (
  <span
    aria-hidden="true"
    className={`mr-2 inline-block size-2 rounded-full ${color}`}
  />
);

export default () => (
  <div className="max-w-md">
    <Panel>
      <Panel.Header>
        <Title>Payout November 2026</Title>
      </Panel.Header>
      <Panel.Content>
        <DataList>
          <DataList.Item>
            <DataList.Label>
              <Marker color="bg-primary" />
              Ticket revenue
            </DataList.Label>
            <DataList.Value>
              <Amount value={12480} />
            </DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>
              <Marker color="bg-info-accent" />
              System fee{' '}
              <ContextualHelp>
                <ContextualHelp.Title>System fee</ContextualHelp.Title>
                <ContextualHelp.Content>
                  1.2% of the ticket revenue, as agreed in your contract.
                </ContextualHelp.Content>
              </ContextualHelp>
            </DataList.Label>
            <DataList.Value>
              <Amount value={-149.76} />
            </DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label>
              <Marker color="bg-warning-accent" />
              Payment fees
            </DataList.Label>
            <DataList.Value>
              <Amount value={-187.2} />
            </DataList.Value>
          </DataList.Item>
          <DataList.Item variant="total">
            <DataList.Label>Payout</DataList.Label>
            <DataList.Value>
              <Amount value={12143.04} />
            </DataList.Value>
          </DataList.Item>
        </DataList>
      </Panel.Content>
    </Panel>
  </div>
);
