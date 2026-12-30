import { useState } from 'react';
import { RouterProvider, Stack, Stepper, Text } from '@marigold/components';

const ROUTES = [
  { id: 'signin', label: 'Sign in', href: '/checkout/signin' },
  { id: 'plan', label: 'Choose plan', href: '/checkout/plan' },
  { id: 'pay', label: 'Pay', href: '/checkout/pay' },
];

export default () => {
  const [path, setPath] = useState('/checkout/plan');
  const current = ROUTES.find(route => route.href === path) ?? ROUTES[0];

  return (
    <RouterProvider navigate={setPath}>
      <Stack space={4}>
        <Stepper
          aria-label="Checkout progress"
          selectedKey={current.id}
          completedKeys={['signin']}
          selectableKeys={['signin', 'plan']}
        >
          {ROUTES.map(route => (
            <Stepper.Item key={route.id} id={route.id} href={route.href}>
              {route.label}
            </Stepper.Item>
          ))}
        </Stepper>
        <Text>Current route: {path}</Text>
      </Stack>
    </RouterProvider>
  );
};
