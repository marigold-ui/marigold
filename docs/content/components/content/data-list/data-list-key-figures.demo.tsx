import {
  DataList,
  Inline,
  NumericFormat,
  Panel,
  Text,
  Title,
  VisuallyHidden,
} from '@marigold/components';
import { ArrowDown, ArrowUp } from '@marigold/icons';

export default () => (
  <Panel>
    <Panel.Header>
      <Title>Last 30 days</Title>
    </Panel.Header>
    <Panel.Content>
      <DataList orientation="vertical" size="large">
        <DataList.Item>
          <DataList.Label>Tickets sold</DataList.Label>
          <DataList.Value>
            <Inline space="related" alignY="center">
              <NumericFormat value={8540} />
              <Text as="span" variant="positive" fontSize="sm">
                <ArrowUp size={14} aria-hidden />
                <NumericFormat
                  value={0.052}
                  style="percent"
                  minimumFractionDigits={1}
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
          <DataList.Label>Revenue</DataList.Label>
          <DataList.Value>
            <Inline space="related" alignY="center">
              <NumericFormat
                value={212760}
                style="currency"
                currency="EUR"
                maximumFractionDigits={0}
              />
              <Text as="span" variant="positive" fontSize="sm">
                <ArrowUp size={14} aria-hidden />
                <NumericFormat
                  value={0.081}
                  style="percent"
                  minimumFractionDigits={1}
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
          <DataList.Label>Refund rate</DataList.Label>
          <DataList.Value>
            <Inline space="related" alignY="center">
              <NumericFormat
                value={0.012}
                style="percent"
                minimumFractionDigits={1}
              />
              {/* Fewer refunds is good news, so the falling rate is positive. */}
              <Text as="span" variant="positive" fontSize="sm">
                <ArrowDown size={14} aria-hidden />
                <NumericFormat
                  value={-0.3}
                  minimumFractionDigits={1}
                  signDisplay="exceptZero"
                />
                pt
                <VisuallyHidden>, improvement</VisuallyHidden>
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
