import { useState } from 'react';
import {
  Button,
  Description,
  EmptyState,
  Inline,
  ListView,
  Stack,
  TextValue,
} from '@marigold/components';

const files = [
  { id: 'report', name: 'Q3 report', edited: 'Edited 2 days ago' },
  { id: 'budget', name: 'Budget draft', edited: 'Edited yesterday' },
  { id: 'notes', name: 'Meeting notes', edited: 'Edited just now' },
];

export default () => {
  // Stands in for the request: true until the files arrive.
  const [loading, setLoading] = useState(true);

  return (
    <Stack space={4}>
      <ListView
        aria-label="Recent files"
        selectionMode="multiple"
        allowSelectAll
        loading={loading} // [!code highlight]
        skeletonItemCount={3} // [!code highlight]
        items={loading ? [] : files}
        emptyState={
          <EmptyState
            title="No files yet"
            description="Files you add show up here."
          />
        }
      >
        {file => (
          <ListView.Item textValue={file.name}>
            <TextValue>{file.name}</TextValue>
            <Description>{file.edited}</Description>
          </ListView.Item>
        )}
      </ListView>
      <Inline>
        <Button onPress={() => setLoading(!loading)}>
          {loading ? 'Show files' : 'Show skeleton'}
        </Button>
      </Inline>
    </Stack>
  );
};
