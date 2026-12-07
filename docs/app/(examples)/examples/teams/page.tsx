'use client';

import { people } from '@/lib/data/people';
import type { Person } from '@/lib/data/people';
import { teams } from '@/lib/data/teams';
import { Plus } from 'lucide-react';
import {
  Button,
  Card,
  Description,
  EmptyState,
  Inline,
  Link,
  Page,
  Stack,
  Text,
  Tiles,
  Title,
} from '@marigold/components';

// One card per team: who leads it, how many people are in it and who is still
// to accept an invitation. Finance has no members yet, so it shows the empty
// state with the next step.

const membersOf = (memberIds: readonly string[]): Person[] =>
  memberIds
    .map(id => people.find(person => person.id === id))
    .filter((person): person is Person => person !== undefined);

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? '' : 's'}`;

const memberSummary = (members: Person[]) => {
  const invited = members.filter(person => person.status === 'invited').length;
  const total = plural(members.length, 'member');
  return invited > 0 ? `${total}, ${invited} invited` : total;
};

const TeamsPage = () => (
  <Page>
    <Page.Header>
      <Title>Teams</Title>
      <Description>
        {teams.length} teams, {people.length} users. Every user belongs to one
        team.
      </Description>
      <Button variant="primary">
        <Plus />
        Create team
      </Button>
    </Page.Header>

    <Tiles stretch tilesWidth="20rem" space="regular">
      {teams.map(team => {
        const members = membersOf(team.memberIds);
        const lead = people.find(person => person.id === team.leadId);
        return (
          <Card key={team.id} stretch headingLevel={2}>
            <Card.Header>
              <Title>{team.name}</Title>
              <Description>{team.description}</Description>
            </Card.Header>
            {members.length === 0 ? (
              <Card.Content>
                <EmptyState
                  headingLevel={3}
                  title="No members yet"
                  description="Add people to this team to give them its work."
                  action={
                    <Button size="small">
                      <Plus />
                      Add members
                    </Button>
                  }
                />
              </Card.Content>
            ) : (
              <Card.Content>
                <Stack space="regular" alignX="left">
                  {lead ? (
                    <Inline space="related" alignY="center" noWrap>
                      <img
                        src={lead.avatar}
                        alt=""
                        className="block size-10 shrink-0 rounded-full"
                      />
                      <Stack>
                        <Link href={`/examples/users/${lead.id}`}>
                          {lead.name}
                        </Link>
                        <Text variant="muted" fontSize="sm">
                          Team lead
                        </Text>
                      </Stack>
                    </Inline>
                  ) : null}
                  <Inline space="related" alignY="center">
                    <Inline space="tight" alignY="center" noWrap>
                      {members.map(member => (
                        <img
                          key={member.id}
                          src={member.avatar}
                          alt={member.name}
                          className="block size-8 rounded-full"
                        />
                      ))}
                    </Inline>
                    <Text variant="muted" fontSize="sm">
                      {memberSummary(members)}
                    </Text>
                  </Inline>
                </Stack>
              </Card.Content>
            )}
          </Card>
        );
      })}
    </Tiles>
  </Page>
);

export default TeamsPage;
