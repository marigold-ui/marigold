'use client';

import { people } from '@/lib/data/people';
import { teamName } from '@/lib/data/teams';
import { UserRoundPlus } from 'lucide-react';
import {
  Badge,
  Button,
  DateFormat,
  Description,
  Inline,
  Page,
  Panel,
  Scrollable,
  Stack,
  Table,
  Text,
  Title,
} from '@marigold/components';
import { personDate, userStatus } from '../../_shared/demo-data';

// The "List / index" layout: one full-width Panel around a table, each row
// linking to the user's detail page. Name stays pinned while the other
// columns scroll on a phone.

const invited = people.filter(person => person.status === 'invited').length;

// Most users are active, so their badge stays neutral and the states that need
// a look (invited, suspended) are the ones with colour.
const statusBadge = (status: keyof typeof userStatus) =>
  status === 'active' ? 'default' : userStatus[status].variant;

const UsersPage = () => (
  <Page>
    <Page.Header>
      <Title>Users</Title>
      <Description>
        {people.length} users, {invited} of them invited and not signed in yet.
      </Description>
      <Button variant="primary">
        <UserRoundPlus />
        Invite user
      </Button>
    </Page.Header>
    <Panel>
      <Panel.Content bleed>
        <Scrollable>
          <Table aria-label="Users">
            <Table.Header>
              <Table.Column rowHeader sticky="start" width={280}>
                Name
              </Table.Column>
              <Table.Column width="1fr" minWidth={200}>
                Team
              </Table.Column>
              <Table.Column width={100}>Role</Table.Column>
              <Table.Column width={120}>Status</Table.Column>
              <Table.Column width={180}>Joined</Table.Column>
            </Table.Header>
            <Table.Body>
              {people.map(person => (
                <Table.Row
                  key={person.id}
                  id={person.id}
                  href={`/examples/users/${person.id}`}
                >
                  <Table.Cell textValue={person.name}>
                    <Inline space="related" alignY="center" noWrap>
                      <img
                        src={person.avatar}
                        alt=""
                        className="block size-8 shrink-0 rounded-full"
                      />
                      <Stack>
                        <Text>{person.name}</Text>
                        <Text variant="muted" fontSize="xs">
                          {person.email}
                        </Text>
                      </Stack>
                    </Inline>
                  </Table.Cell>
                  <Table.Cell>{teamName(person.team)}</Table.Cell>
                  <Table.Cell>{person.role}</Table.Cell>
                  <Table.Cell>
                    <Badge variant={statusBadge(person.status)}>
                      {userStatus[person.status].label}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>
                    {person.status === 'invited' ? (
                      // Not joined yet: the date is when the invitation went out.
                      <Text variant="muted">
                        Invited{' '}
                        <DateFormat
                          value={personDate(person.joined)}
                          dateStyle="medium"
                        />
                      </Text>
                    ) : (
                      <DateFormat
                        value={personDate(person.joined)}
                        dateStyle="medium"
                      />
                    )}
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </Scrollable>
      </Panel.Content>
    </Panel>
  </Page>
);

export default UsersPage;
