'use client';

import {
  Description,
  Inline,
  NumberField,
  Panel,
  Select,
  Stack,
  Title,
} from '@marigold/components';

// Master-only: the terms Reservix and the organiser agreed on. Organisers do
// not see this panel, so the whole panel carries the master marker.
export const CommissionPayout = () => (
  <Panel variant="master" size="form">
    <Panel.Header>
      <Title>Commission and payout</Title>
      <Description>
        Terms agreed with the organizer for this event. Defaults come from the
        contract.
      </Description>
    </Panel.Header>
    <Panel.Content>
      <Stack space="regular">
        <Inline space="related">
          <Select
            label="Fee model"
            name="feeModel"
            defaultValue="percentage"
            width={64}
          >
            <Select.Option id="percentage">Percentage per ticket</Select.Option>
            <Select.Option id="fixed">Fixed fee per ticket</Select.Option>
            <Select.Option id="both">Percentage plus fixed fee</Select.Option>
          </Select>
          <NumberField
            label="Commission"
            name="commission"
            defaultValue={0.08}
            formatOptions={{ style: 'percent', maximumFractionDigits: 1 }}
            step={0.005}
            minValue={0}
            maxValue={0.3}
            width={32}
          />
        </Inline>
        <Select
          label="Payout schedule"
          name="payoutSchedule"
          defaultValue="after-event"
          width={64}
        >
          <Select.Option id="after-event">After the event</Select.Option>
          <Select.Option id="weekly">Weekly</Select.Option>
          <Select.Option id="monthly">Monthly</Select.Option>
        </Select>
      </Stack>
    </Panel.Content>
  </Panel>
);
