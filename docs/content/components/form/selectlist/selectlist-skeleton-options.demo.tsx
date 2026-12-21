import { useState } from 'react';
import {
  Button,
  Description,
  EmptyState,
  Inline,
  SelectList,
  Stack,
  TextValue,
} from '@marigold/components';

const ticketTypes = [
  { id: 'standard', name: 'Standard', description: 'Seat in any block' },
  { id: 'reduced', name: 'Reduced', description: 'Students and seniors' },
  { id: 'vip', name: 'VIP', description: 'Front rows with lounge access' },
];

export default () => {
  // Stands in for the request: true until the options arrive.
  const [loading, setLoading] = useState(true);

  return (
    <Stack space={4}>
      <SelectList
        label="Ticket types"
        selectionMode="multiple"
        allowSelectAll
        loading={loading} // [!code highlight]
        skeletonOptionCount={3} // [!code highlight]
        items={loading ? [] : ticketTypes}
        emptyState={
          <EmptyState
            title="No ticket types yet"
            description="Ticket types you create show up here."
          />
        }
      >
        {(ticket: (typeof ticketTypes)[number]) => (
          <SelectList.Option textValue={ticket.name}>
            <TextValue>{ticket.name}</TextValue>
            <Description>{ticket.description}</Description>
          </SelectList.Option>
        )}
      </SelectList>
      <Inline>
        <Button onPress={() => setLoading(!loading)}>
          {loading ? 'Show options' : 'Show skeleton'}
        </Button>
      </Inline>
    </Stack>
  );
};
