import { useEffect, useState } from 'react';
import {
  Badge,
  Button,
  Card,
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

export default () => {
  const [loading, setLoading] = useState(false);
  // Empty at first: a region rendered with its text already in it stays silent.
  const [status, setStatus] = useState('');

  // Simulates a request. In an app, `loading` comes from your data hook, and the
  // skeleton waits about a second before it shows. The demo skips that delay.
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => {
      setLoading(false);
      setStatus('Event loaded');
    }, 2000);
    return () => clearTimeout(timer);
  }, [loading]);

  const reload = () => {
    setLoading(true);
    setStatus('Loading event…');
  };

  return (
    <Stack space="regular" alignX="left">
      {/* `loading`, not `disabled`, so the button keeps keyboard focus. */}
      <Button onPress={reload} loading={loading}>
        Reload
      </Button>
      {/* Stays mounted, only its text changes, so screen readers announce it. */}
      <VisuallyHidden role="status">{status}</VisuallyHidden>
      <div className="w-80">
        {loading ? <EventCardSkeleton /> : <EventCard />}
      </div>
    </Stack>
  );
};
