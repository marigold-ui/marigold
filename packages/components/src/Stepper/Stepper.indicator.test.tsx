import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { nextFrames } from '../test.utils';
import { Controlled } from './Stepper.stories';

// The current marker shows its step number next to the indicator.
const indicatorOffset = (stepNumber: string) => {
  const number = screen.getByText(stepNumber);
  // eslint-disable-next-line testing-library/no-node-access
  const indicator = number.previousElementSibling as HTMLElement;
  // eslint-disable-next-line testing-library/no-node-access
  const marker = indicator.parentElement as HTMLElement;
  return (
    indicator.getBoundingClientRect().left - marker.getBoundingClientRect().left
  );
};

test('moves the current-step indicator straight to the new step', async () => {
  const user = userEvent.setup();
  render(
    <>
      <style>
        {'[data-placement] { transition-duration: 10s !important; }'}
      </style>
      <Controlled.Component />
    </>
  );

  await user.click(screen.getByRole('button', { name: /Account/ }));
  await nextFrames();

  expect(indicatorOffset('1')).toBeCloseTo(0, 0);
});
