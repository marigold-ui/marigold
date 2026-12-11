'use client';

import { type Person, people } from '@/lib/data/people';
import { teamName } from '@/lib/data/teams';
import type { ReactNode } from 'react';
import { notFound, useParams } from 'next/navigation';
import {
  ActionMenu,
  Badge,
  Button,
  ButtonGroup,
  Columns,
  DateFormat,
  Description,
  Inline,
  Link,
  Page,
  Panel,
  Scrollable,
  Stack,
  Table,
  Text,
  Title,
} from '@marigold/components';
import { personDate, userStatus } from '../../../_shared/demo-data';
import { getActivity } from './activity';

// The user detail is the drill-in from the Users list (the "Detail / record"
// layout): a primary column with the user's content and a narrower secondary
// "Overview" column for status and metadata. Every fact appears once: name and
// job title in the header, contact details in Profile, account facts in
// Overview.
//
// `Columns` cannot reorder its children when it collapses, so on a phone the
// Overview panel ends up last. The status badge is therefore shown beside the
// portrait as well, where it is near the top of the page.

// The "More actions" menu in the header offers what makes sense for the
// user's current status.
const getStatusActions = (status: Person['status']) => {
  switch (status) {
    case 'invited':
      return [
        { id: 'resend', label: 'Resend invitation' },
        { id: 'revoke', label: 'Revoke invitation' },
      ];
    case 'active':
      return [{ id: 'suspend', label: 'Suspend user' }];
    case 'suspended':
      return [{ id: 'reactivate', label: 'Reactivate user' }];
  }
};

// One row of the facts recipe: muted label, regular-weight value.
const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <Inline space="related" alignX="between" alignY="center">
    <Text variant="muted" fontSize="sm">
      {label}
    </Text>
    {children}
  </Inline>
);

const UserDetailPage = () => {
  const params = useParams<{ id: string }>();
  const person = people.find(p => p.id === params.id);

  if (!person) notFound();

  const status = userStatus[person.status];
  const teammates = people.filter(
    p => p.team === person.team && p.id !== person.id
  );

  return (
    <Page>
      <Page.Header>
        <Title>{person.name}</Title>
        <Description>{person.position}</Description>
        <ButtonGroup aria-label="User actions">
          <Button variant="primary">Edit user</Button>
          <ActionMenu size="icon" aria-label="More actions">
            {getStatusActions(person.status).map(action => (
              <ActionMenu.Item key={action.id} id={action.id}>
                {action.label}
              </ActionMenu.Item>
            ))}
            <ActionMenu.Item id="remove" variant="destructive">
              Remove user
            </ActionMenu.Item>
          </ActionMenu>
        </ButtonGroup>
      </Page.Header>

      <Columns columns={[2, 1]} space="regular" collapseAt="60rem">
        {/* Primary column: the user's content */}
        <Stack space="regular">
          <Panel>
            <Panel.Header>
              <Title>Profile</Title>
            </Panel.Header>
            <Panel.Content>
              <Inline space="regular" alignY="center">
                <img
                  src={person.avatar}
                  alt=""
                  className="block size-22 shrink-0 rounded-full"
                />
                <Stack space="related">
                  <Inline>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </Inline>
                  <Link href={`mailto:${person.email}`}>{person.email}</Link>
                  <Text variant="muted">{person.location}</Text>
                </Stack>
              </Inline>
            </Panel.Content>
          </Panel>

          <Panel>
            <Panel.Header>
              <Title>Recent activity</Title>
            </Panel.Header>
            <Panel.Content bleed>
              <Scrollable>
                <Table aria-label="Recent activity" size="compact">
                  <Table.Header>
                    <Table.Column width={140}>Date</Table.Column>
                    <Table.Column rowHeader width="1fr" minWidth={200}>
                      Event
                    </Table.Column>
                  </Table.Header>
                  <Table.Body>
                    {getActivity(person).map(entry => (
                      <Table.Row key={entry.id} id={entry.id}>
                        <Table.Cell>
                          <DateFormat value={entry.date} dateStyle="medium" />
                        </Table.Cell>
                        <Table.Cell>{entry.text}</Table.Cell>
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table>
              </Scrollable>
            </Panel.Content>
          </Panel>
        </Stack>

        {/* Secondary column: account facts and the people they work with */}
        <Stack space="regular">
          <Panel>
            <Panel.Header>
              <Title>Overview</Title>
            </Panel.Header>
            <Panel.Content>
              <Stack space="related">
                <Fact label="Status">
                  <Badge variant={status.variant}>{status.label}</Badge>
                </Fact>
                <Fact label="Role">
                  <Text weight="medium">{person.role}</Text>
                </Fact>
                <Fact label="Team">
                  <Text weight="medium">{teamName(person.team)}</Text>
                </Fact>
                <Fact
                  label={person.status === 'invited' ? 'Invited' : 'Joined'}
                >
                  <Text weight="medium">
                    <DateFormat
                      value={personDate(person.joined)}
                      dateStyle="medium"
                    />
                  </Text>
                </Fact>
                {person.status !== 'invited' && (
                  <Fact label="Last active">
                    <Text weight="medium">
                      <DateFormat
                        value={personDate(person.lastActive)}
                        dateStyle="medium"
                      />
                    </Text>
                  </Fact>
                )}
              </Stack>
            </Panel.Content>
          </Panel>

          <Panel>
            <Panel.Header>
              <Title>Teammates</Title>
              <Description>
                {teammates.length === 0
                  ? 'No teammates'
                  : `${teammates.length} ${teammates.length === 1 ? 'teammate' : 'teammates'}`}
              </Description>
            </Panel.Header>
            <Panel.Content>
              {teammates.length > 0 ? (
                <Stack space="related">
                  {teammates.map(teammate => (
                    <Inline
                      key={teammate.id}
                      space="related"
                      alignY="center"
                      noWrap
                    >
                      <img
                        src={teammate.avatar}
                        alt=""
                        className="block size-10 shrink-0 rounded-full"
                      />
                      <Stack>
                        <Link href={`/examples/users/${teammate.id}`}>
                          {teammate.name}
                        </Link>
                        <Text variant="muted" fontSize="sm">
                          {teammate.position}
                        </Text>
                      </Stack>
                    </Inline>
                  ))}
                </Stack>
              ) : (
                <Text variant="muted">No one else is in this team yet.</Text>
              )}
            </Panel.Content>
          </Panel>
        </Stack>
      </Columns>
    </Page>
  );
};

export default UserDetailPage;
