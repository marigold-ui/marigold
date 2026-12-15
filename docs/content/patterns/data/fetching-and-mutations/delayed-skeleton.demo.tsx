import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import {
  Button,
  Card,
  Inline,
  Skeleton,
  Stack,
  Text,
  Title,
  VisuallyHidden,
} from '@marigold/components';

// True once `loading` has lasted `delay`, and then for at least `minDuration`,
// so a fast response shows no skeleton and a slow one never flashes it.
const useShowSkeleton = (
  loading: boolean,
  { delay = 1000, minDuration = 1000 } = {}
) => {
  const [show, setShow] = useState(false);
  const shownAtRef = useRef(0);

  useEffect(() => {
    if (loading && !show) {
      const timer = setTimeout(() => {
        shownAtRef.current = Date.now();
        setShow(true);
      }, delay);
      return () => clearTimeout(timer);
    }
    if (!loading && show) {
      const remaining = minDuration - (Date.now() - shownAtRef.current);
      const timer = setTimeout(() => setShow(false), Math.max(0, remaining));
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [loading, show, delay, minDuration]);

  return show;
};

interface Request {
  id: number;
  duration: number;
}

// Pretend backend. Every request gets its own key, so nothing comes from the
// cache and each one is a first load.
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const useEventDetails = ({ id, duration }: Request) =>
  useQuery({
    queryKey: ['event', id, duration],
    queryFn: async () => {
      await wait(duration);
      return { title: 'Summer Open Air', venue: 'Stadtpark, Bielefeld' };
    },
  });

const EventSkeleton = () => (
  <Card aria-hidden="true" stretch>
    <Card.Header>
      <Skeleton width="1/2" height={5} />
    </Card.Header>
    <Card.Content>
      <Skeleton height={5} />
    </Card.Content>
  </Card>
);

interface EventDetailsProps {
  title: string;
  venue: string;
}

const EventDetails = ({ title, venue }: EventDetailsProps) => (
  <Card stretch>
    <Card.Header>
      <Title>{title}</Title>
    </Card.Header>
    <Card.Content>
      <Text>{venue}</Text>
    </Card.Content>
  </Card>
);

const Event = () => {
  const [request, setRequest] = useState<Request>({ id: 0, duration: 300 });
  const { data, isLoading } = useEventDetails(request);
  const showSkeleton = useShowSkeleton(isLoading);

  const load = (duration: number) =>
    setRequest(previous => ({ id: previous.id + 1, duration }));

  // Check `showSkeleton` first: it can outlast `isLoading`.
  let status = '';
  let content = null;
  if (showSkeleton) {
    status = 'Loading event…';
    content = <EventSkeleton />;
  } else if (data) {
    status = 'Event loaded';
    content = <EventDetails {...data} />;
  }

  return (
    <Stack space="regular" alignX="left">
      <Inline space="related">
        <Button onPress={() => load(300)}>Fast response</Button>
        <Button onPress={() => load(3000)}>Slow response</Button>
      </Inline>
      {/* Stays mounted, only its text changes, so screen readers announce it. */}
      <VisuallyHidden role="status">{status}</VisuallyHidden>
      {/* Keeps its height while the card is gone, so nothing below it moves. */}
      <div className="h-32 w-80">{content}</div>
    </Stack>
  );
};

const queryClient = new QueryClient();

export default () => (
  <QueryClientProvider client={queryClient}>
    <Event />
  </QueryClientProvider>
);
