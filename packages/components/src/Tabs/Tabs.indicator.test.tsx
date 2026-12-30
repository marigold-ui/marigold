import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { commands, page } from 'vitest/browser';
import { Basic, Mobile } from './Tabs.stories';

const nextFrame = () =>
  new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

const indicatorOffset = (tab: HTMLElement) =>
  within(tab).getByTestId('tab-indicator').getBoundingClientRect().left -
  tab.getBoundingClientRect().left;

// A long glide, so it is still mid-flight however slow the runner.
const slowGlide = (
  <style>
    {'[data-testid="tab-indicator"] { transition-duration: 10s !important; }'}
  </style>
);

afterEach(async () => {
  await commands.emulateReducedMotion(null);
  await page.viewport(1280, 720);
});

test('glides the indicator to the new tab', async () => {
  const user = userEvent.setup();
  render(
    <>
      {slowGlide}
      <Basic.Component />
    </>
  );
  const tab = screen.getAllByRole('tab', { name: 'Keyboard Settings' })[0];

  await user.click(tab);
  await nextFrame();
  await nextFrame();

  expect(Math.abs(indicatorOffset(tab))).toBeGreaterThan(1);
});

test('moves the indicator without gliding under reduced motion', async () => {
  const user = userEvent.setup();
  await commands.emulateReducedMotion('reduce');
  render(
    <>
      {slowGlide}
      <Basic.Component />
    </>
  );
  const tab = screen.getAllByRole('tab', { name: 'Keyboard Settings' })[0];

  await user.click(tab);
  await nextFrame();
  await nextFrame();

  expect(indicatorOffset(tab)).toBeCloseTo(0, 0);
});

test('leaves the indicator of another tab list in place', async () => {
  const user = userEvent.setup();
  render(
    <>
      {slowGlide}
      <Basic.Component />
      <Basic.Component />
    </>
  );
  const [firstList, secondList] = screen.getAllByRole('tablist');
  const untouched = within(firstList).getByRole('tab', { selected: true });

  await user.click(
    within(secondList).getByRole('tab', { name: 'Keyboard Settings' })
  );
  await nextFrame();
  await nextFrame();

  expect(indicatorOffset(untouched)).toBeCloseTo(0, 0);
});

test('settles the indicator under a tab scrolled into view', async () => {
  const user = userEvent.setup();
  await page.viewport(375, 800);
  render(<Mobile.Component />);
  const tab = screen.getAllByRole('tab', { name: 'Audit log' })[0];

  await user.click(tab);
  await nextFrame();
  await nextFrame();
  const indicator = within(tab).getByTestId('tab-indicator');
  await Promise.all(indicator.getAnimations().map(({ finished }) => finished));

  expect(indicatorOffset(tab)).toBeCloseTo(0, 0);
  expect(indicator.getBoundingClientRect().width).toBeCloseTo(
    tab.getBoundingClientRect().width,
    0
  );
});
