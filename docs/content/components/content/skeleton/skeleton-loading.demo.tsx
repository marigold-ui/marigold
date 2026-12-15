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

// Mirrors EventCard: title, two lines of text, a badge. Same layout, same gaps,
// and text lines as tall as the card's line height. The title and the badge are
// 18px, off the scale: one placeholder is 2px taller, one 2px shorter, so the
// card keeps its height.
const EventCardSkeleton = () => (
  <Card aria-hidden="true" stretch>
    <Card.Header>
      <Skeleton width="1/2" height={5} />
    </Card.Header>
    <Card.Content>
      <Stack space="related">
        <Skeleton height={5} />
        <Skeleton width="2/3" height={5} />
        <Skeleton width={16} height={4} variant="rounded" />
      </Stack>
    </Card.Content>
  </Card>
);

const EventCard = () => (
  <Card stretch>
    <Card.Header>
      <Title>Summer Open Air</Title>
    </Card.Header>
    <Card.Content>
      <Stack space="related">
        <Text>Stadtpark, Bielefeld</Text>
        <Text>Saturday, 18 July, 19:00</Text>
        <Inline>
          <Badge variant="success">On sale</Badge>
        </Inline>
      </Stack>
    </Card.Content>
  </Card>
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
  return <EventCard />;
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
        {loading ? <EventCardSkeleton /> : <Content outcome={outcome} />}
      </div>
    </Stack>
  );
};
