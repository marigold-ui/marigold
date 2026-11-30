'use client';

import {
  Button,
  ConfirmationDialog,
  Description,
  Dialog,
  Inline,
  Panel,
  Stack,
  Text,
  Title,
  useToast,
} from '@marigold/components';

// Only actions that concern every tab of this page belong here. Each row says
// its own consequence, so the panel does not promise "no undo" for all of them.
export const DangerZone = () => {
  const { addToast } = useToast();

  return (
    <Panel variant="destructive" size="form">
      <Panel.Header>
        <Title>Danger zone</Title>
        <Description>Actions on all event defaults at once.</Description>
      </Panel.Header>
      <Panel.Content>
        {/* noWrap keeps the button beside its text on a narrow screen instead
            of dropping it onto a line of its own. */}
        <Inline noWrap alignX="between" alignY="center" space="related">
          <Stack space="tight">
            <Text weight="medium">Reset all event defaults</Text>
            <Text variant="muted" fontSize="sm">
              Every field on this page goes back to its original value. Existing
              events keep their settings.
            </Text>
          </Stack>
          <Dialog.Trigger>
            <Button variant="destructive-ghost">Reset</Button>
            <ConfirmationDialog
              variant="destructive"
              title="Reset all event defaults?"
              confirmationLabel="Reset defaults"
              onConfirm={() => {
                addToast({ title: 'Event defaults reset', variant: 'success' });
              }}
            >
              <Text>
                Your changes on all three tabs are replaced by the original
                values. You can set them again at any time.
              </Text>
            </ConfirmationDialog>
          </Dialog.Trigger>
        </Inline>
      </Panel.Content>
    </Panel>
  );
};
