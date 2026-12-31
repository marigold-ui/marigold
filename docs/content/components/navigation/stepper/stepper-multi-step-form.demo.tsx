import type { Key } from 'react';
import { useState } from 'react';
import {
  Button,
  Headline,
  Inline,
  Stack,
  Stepper,
  Text,
  TextField,
} from '@marigold/components';

const STEPS = [
  { id: 'contact', label: 'Contact' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'review', label: 'Review' },
];

const StepPanel = ({ step }: { step: Key }) => {
  if (step === 'contact') {
    return (
      <Stack space={4}>
        <Headline level={3}>Contact</Headline>
        <TextField label="Full name" />
        <TextField label="Email" type="email" />
      </Stack>
    );
  }

  if (step === 'delivery') {
    return (
      <Stack space={4}>
        <Headline level={3}>Delivery</Headline>
        <TextField label="Street and number" />
        <TextField label="City" />
      </Stack>
    );
  }

  return (
    <Stack space={4}>
      <Headline level={3}>Review</Headline>
      <Text>Check your details, then place the order.</Text>
    </Stack>
  );
};

export default () => {
  const [index, setIndex] = useState(0);
  const [completed, setCompleted] = useState<Key[]>([]);
  const [placed, setPlaced] = useState(false);
  const isLast = index === STEPS.length - 1;

  const reachable = STEPS.slice(0, completed.length + 1).map(step => step.id);

  const advance = () => {
    // Ignore a second press instead of disabling the focused button.
    if (placed) return;
    setCompleted(done =>
      done.includes(STEPS[index].id) ? done : [...done, STEPS[index].id]
    );
    if (isLast) setPlaced(true);
    else setIndex(current => current + 1);
  };

  return (
    <Stack space={8}>
      <Stepper
        aria-label="Order progress"
        selectedKey={STEPS[index].id}
        completedKeys={completed}
        selectableKeys={placed ? [] : reachable}
        onSelectionChange={key =>
          setIndex(STEPS.findIndex(step => step.id === key))
        }
      >
        {STEPS.map(step => (
          <Stepper.Item key={step.id} id={step.id}>
            {step.label}
          </Stepper.Item>
        ))}
      </Stepper>

      <StepPanel step={STEPS[index].id} />

      <Inline alignX="between" alignY="center">
        <Button
          variant="secondary"
          disabled={index === 0 || placed}
          onPress={() => setIndex(current => current - 1)}
        >
          Back
        </Button>
        <Inline space={4} alignY="center">
          <Text aria-live="polite">
            {placed && 'Your order has been placed.'}
          </Text>
          <Button variant="primary" onPress={advance}>
            {isLast ? 'Place order' : 'Continue'}
          </Button>
        </Inline>
      </Inline>
    </Stack>
  );
};
