import type { ReactNode } from 'react';
import { useState, useTransition } from 'react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Inline,
  Skeleton,
  Stack,
  Text,
  Title,
  VisuallyHidden,
} from '@marigold/components';

// The card and its title are known before the data, so they stay in place.
// Only the content changes: skeleton, event, empty state or error state.
const NextEvent = ({ children }: { children: ReactNode }) => (
  <Card stretch>
    <Card.Header>
      <Title>Next event</Title>
    </Card.Header>
    <Card.Content>{children}</Card.Content>
  </Card>
);

// Mirrors EventDetails: three lines of card text and a badge.
const EventDetailsSkeleton = () => (
  <Stack space="related">
    <Skeleton width="3/4" height={5} />
    <Skeleton height={5} />
    <Skeleton width="2/3" height={5} />
    <Skeleton variant="badge" />
  </Stack>
);

const EventDetails = () => (
  <Stack space="related">
    <Text weight="bold">Summer Open Air</Text>
    <Text>Stadtpark, Bielefeld</Text>
    <Text>Saturday, 18 July, 19:00</Text>
    <Inline>
      <Badge>On sale</Badge>
    </Inline>
  </Stack>
);

// The three ways a load can end, with the message the status region announces.
// The texts match the snippet above the demo.
const outcomes = {
  data: { label: 'Load an event', status: '1 event' },
  empty: { label: 'Load no events', status: 'No events yet' },
  error: { label: 'Fail the load', status: 'Events could not be loaded' },
};

type Outcome = keyof typeof outcomes;

const outcomeKeys = Object.keys(outcomes) as Outcome[];

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const Content = ({ outcome }: { outcome: Outcome }) => {
  if (outcome === 'error') {
    return <ErrorState title="Events could not be loaded" />;
  }
  if (outcome === 'empty') return <EmptyState title="No events yet" />;
  return <EventDetails />;
};

export default () => {
  const [outcome, setOutcome] = useState<Outcome>('data');
  const [requested, setRequested] = useState<Outcome>('data');
  const [loading, startLoading] = useTransition();
  // Empty at first: a region rendered with its text already in it stays silent.
  const [status, setStatus] = useState('');

  // Simulates a request. In an app, `loading` comes from your data hook, and the
  // skeleton waits about a second before it shows. The demo skips that delay.
  const load = (next: Outcome) => {
    setRequested(next);
    setStatus('Loading events…');
    startLoading(async () => {
      await wait(2000);
      startLoading(() => {
        setOutcome(next);
        setStatus(outcomes[next].status);
      });
    });
  };

  return (
    <Stack space="regular" alignX="left">
      <Inline space="related">
        {outcomeKeys.map(key => (
          // `loading`, not `disabled`, so the pressed button keeps keyboard focus.
          <Button
            key={key}
            onPress={() => load(key)}
            loading={loading && requested === key}
          >
            {outcomes[key].label}
          </Button>
        ))}
      </Inline>
      {/* Stays mounted, only its text changes, so screen readers announce it. */}
      <VisuallyHidden role="status">{status}</VisuallyHidden>
      <div className="w-80">
        <NextEvent>
          {loading ? <EventDetailsSkeleton /> : <Content outcome={outcome} />}
        </NextEvent>
      </div>
    </Stack>
  );
};
