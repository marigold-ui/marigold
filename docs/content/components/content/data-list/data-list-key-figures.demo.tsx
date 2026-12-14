import {
  DataList,
  Inline,
  NumericFormat,
  Panel,
  Text,
  Title,
  VisuallyHidden,
} from '@marigold/components';
import { ArrowUp } from '@marigold/icons';

export default () => (
  <Panel>
    <Panel.Header>
      <Title>Presale, last 30 days</Title>
    </Panel.Header>
    <Panel.Content>
      <DataList orientation="vertical" size="large">
        <DataList.Item>
          <DataList.Label>Revenue</DataList.Label>
          <DataList.Value>
            <Inline space="related" alignY="center">
              <NumericFormat
                value={48210}
                style="currency"
                currency="EUR"
                maximumFractionDigits={0}
              />
              <Text as="span" variant="positive" fontSize="sm">
                <ArrowUp size={14} aria-hidden />
                <NumericFormat
                  value={0.094}
                  style="percent"
                  maximumFractionDigits={1}
                  signDisplay="exceptZero"
                />
                <VisuallyHidden>, improvement</VisuallyHidden>
              </Text>
            </Inline>
            <Text variant="muted" fontSize="xs">
              vs previous 30 days
            </Text>
          </DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Tickets sold</DataList.Label>
          <DataList.Value>
            <NumericFormat value={1284} />
            <Text variant="muted" fontSize="xs">
              of 1,500 available
            </Text>
          </DataList.Value>
        </DataList.Item>
        <DataList.Item>
          <DataList.Label>Refund rate</DataList.Label>
          <DataList.Value>
            <Inline space="related" alignY="center">
              <NumericFormat
                value={0.021}
                style="percent"
                maximumFractionDigits={1}
              />
              <Text as="span" variant="negative" fontSize="sm">
                <ArrowUp size={14} aria-hidden />
                <NumericFormat
                  value={0.004}
                  style="percent"
                  maximumFractionDigits={1}
                  signDisplay="exceptZero"
                />
                <VisuallyHidden>, decline</VisuallyHidden>
              </Text>
            </Inline>
            <Text variant="muted" fontSize="xs">
              vs previous 30 days
            </Text>
          </DataList.Value>
        </DataList.Item>
      </DataList>
    </Panel.Content>
  </Panel>
);
