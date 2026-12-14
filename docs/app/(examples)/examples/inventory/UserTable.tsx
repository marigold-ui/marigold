import { people } from '@/lib/data/people';
import { UserRoundPlus } from 'lucide-react';
import {
  Badge,
  Button,
  Description,
  Panel,
  Scrollable,
  Table,
  Text,
  Title,
  VisuallyHidden,
} from '@marigold/components';

export const UserTable = () => (
  <Panel>
    <Panel.Header>
      <Title>Users</Title>
      <Description>
        A list of all the users in your account including their name, title,
        email and role.
      </Description>
      <Button size="icon" aria-label="Add user">
        <UserRoundPlus />
      </Button>
    </Panel.Header>
    <Panel.Content bleed>
      <Scrollable>
        <Table
          aria-label="Users"
          selectionMode="multiple"
          defaultSelectedKeys={[people[0].id, people[1].id]}
        >
          <Table.Header>
            <Table.Column rowHeader width="1fr" minWidth={180}>
              Name
            </Table.Column>
            <Table.Column width="1.5fr" minWidth={260}>
              Email
            </Table.Column>
            <Table.Column width={100}>Status</Table.Column>
            <Table.Column width="1fr" minWidth={200}>
              Role
            </Table.Column>
            <Table.Column alignX="right" width={90}>
              <VisuallyHidden>Actions</VisuallyHidden>
            </Table.Column>
          </Table.Header>
          <Table.Body>
            {people.map(person => (
              <Table.Row key={person.id} id={person.id}>
                <Table.Cell textValue={person.name}>
                  <Text weight="semibold">{person.name}</Text>
                </Table.Cell>
                <Table.Cell>{person.email}</Table.Cell>
                <Table.Cell>
                  <Badge variant="success">active</Badge>
                </Table.Cell>
                <Table.Cell>{person.position}</Table.Cell>
                <Table.Cell>
                  <Button>Edit</Button>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Scrollable>
    </Panel.Content>
  </Panel>
);
