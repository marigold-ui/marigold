import type { Key } from 'react';
import { useState } from 'react';
import { Stepper } from '@marigold/components';

export default () => {
  const [selectedKey, setSelectedKey] = useState<Key>('plan');

  return (
    <Stepper
      aria-label="Checkout progress"
      selectedKey={selectedKey}
      completedKeys={['signin']}
      selectableKeys={['signin', 'plan']}
      onSelectionChange={setSelectedKey}
    >
      <Stepper.Item id="signin">Sign in</Stepper.Item>
      <Stepper.Item id="plan">Choose plan</Stepper.Item>
      <Stepper.Item id="pay">Pay</Stepper.Item>
      <Stepper.Item id="done">Done</Stepper.Item>
    </Stepper>
  );
};
