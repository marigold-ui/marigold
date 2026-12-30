import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { commands } from 'vitest/browser';
import { Controlled } from './Stepper.stories';

const nextFrame = () =>
  new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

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

// A long glide, so it is still mid-flight however slow the runner.
const SlowGlide = () => (
  <>
    <style>{'[data-placement] { transition-duration: 10s !important; }'}</style>
    <Controlled.Component />
  </>
);

afterEach(async () => {
  await commands.emulateReducedMotion(null);
});

test('glides the current-step indicator to the new step', async () => {
  const user = userEvent.setup();
  render(<SlowGlide />);

  await user.click(screen.getByRole('button', { name: /Account/ }));
  await nextFrame();
  await nextFrame();

  expect(Math.abs(indicatorOffset('1'))).toBeGreaterThan(1);
});

test('moves the current-step indicator without gliding under reduced motion', async () => {
  const user = userEvent.setup();
  await commands.emulateReducedMotion('reduce');
  render(<SlowGlide />);

  await user.click(screen.getByRole('button', { name: /Account/ }));
  await nextFrame();
  await nextFrame();

  expect(indicatorOffset('1')).toBeCloseTo(0, 0);
});
