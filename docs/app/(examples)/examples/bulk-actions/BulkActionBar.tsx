'use client';

import {
  ActionBar,
  ActionMenu,
  Button,
  Divider,
  Inline,
  ProgressCircle,
  Text,
} from '@marigold/components';
import { CircleCheck, Download, Trash2 } from '@marigold/icons';
import { BulkEditButton } from './BulkEditDrawer';
import { useAffectedEvents } from './hooks/useAffectedEvents';
import { useBulkActions } from './hooks/useBulkActions';
import { useBulkEdit } from './hooks/useBulkEdit';

// The floating toolbar for the current selection. Actions are ordered from
// safe to consequential: the routine verbs first, the long tail in the
// overflow menu, and Delete last, visually separated. While a longer
// operation runs, a running count replaces the actions in place.
//
// While the edit drawer is open the bar hides: its actions would otherwise
// run on the selection the user is still editing, and the bar would sit under
// the drawer. A count of 0 hides it the same way an empty selection does.
export const BulkActionBar = () => {
  const affected = useAffectedEvents();
  const actions = useBulkActions();
  const edit = useBulkEdit();

  return (
    <ActionBar selectedItemCount={edit.isOpen ? 0 : undefined}>
      {actions.sending ? (
        <Inline space="related" alignY="center">
          <ProgressCircle />
          <Text aria-live="polite">
            Sending {actions.sending.done + 1} of {actions.sending.total}…
          </Text>
        </Inline>
      ) : (
        <>
          <Button
            disabled={actions.busy}
            onPress={() => actions.publish(affected)}
          >
            <CircleCheck />
            Publish
          </Button>
          <BulkEditButton disabled={actions.busy} />
          <Button
            loading={actions.exporting}
            disabled={actions.busy && !actions.exporting}
            onPress={() => actions.exportSelected(affected)}
          >
            <Download />
            Export
          </Button>
          <ActionMenu
            aria-label="More actions"
            disabled={actions.busy}
            onAction={key => {
              if (key === 'archive') actions.archive(affected);
              if (key === 'remind') actions.sendReminders(affected);
            }}
          >
            <ActionMenu.Item id="archive">Archive</ActionMenu.Item>
            <ActionMenu.Item id="remind">Send reminders</ActionMenu.Item>
          </ActionMenu>
          <Divider orientation="vertical" />
          <Button
            disabled={actions.busy}
            onPress={() => actions.deleteEvents(affected)}
          >
            <Trash2 />
            Delete
          </Button>
        </>
      )}
    </ActionBar>
  );
};
