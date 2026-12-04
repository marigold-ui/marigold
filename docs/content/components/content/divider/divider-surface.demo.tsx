import {
  Button,
  Description,
  Divider,
  Panel,
  Stack,
  Switch,
  TextField,
  Title,
} from '@marigold/components';

export default () => (
  <Panel>
    <Panel.Header>
      <Title>Event settings</Title>
      <Description>Shown on the event page and on tickets.</Description>
    </Panel.Header>
    <Panel.Content>
      <Stack space="regular">
        <Stack space="regular">
          <TextField
            label="Event name"
            defaultValue="Harborfront Jazz Festival"
          />
          <TextField label="Venue" defaultValue="Harborfront Stage" />
        </Stack>
        <Divider />
        <Stack space="regular">
          <Switch label="Show remaining tickets" defaultSelected />
          <Switch label="Allow seat selection" />
        </Stack>
      </Stack>
    </Panel.Content>
    <Panel.Footer>
      <Button variant="primary">Save</Button>
    </Panel.Footer>
  </Panel>
);
