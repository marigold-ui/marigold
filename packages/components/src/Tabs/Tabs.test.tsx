import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { theme } from '@marigold/theme-rui';
import { MarigoldProvider } from '../Provider/MarigoldProvider';
import type { TabProps } from './Tab';
import { Tabs } from './Tabs';
import {
  Basic,
  WithDisabledKeys,
  WithRenderProps,
  WithSelectedTab,
} from './Tabs.stories';

const user = userEvent.setup();

test('rendering content correctly', () => {
  render(<Basic.Component />);

  expect(screen.getAllByText('Mouse Settings')[0]).toBeInTheDocument();
  expect(screen.getAllByText(/Adjust the sensitivity/)[0]).toBeInTheDocument();
});

test('supports disabled prop', () => {
  render(<WithDisabledKeys.Component />);
  const tab = screen.getAllByText('private')[0];
  expect(tab).toHaveAttribute('aria-disabled', 'true');
  // First tab content should still be visible since disabled tab can't be selected
  expect(
    screen.getAllByText(/This panel displays your profile/)[0]
  ).toBeVisible();
});

test('set defaultValue via props in tabs', () => {
  render(<WithSelectedTab.Component />);
  expect(
    screen.getAllByText(/You're currently in the Settings tab/)[0]
  ).toBeVisible();
});

test('open tabpanel when its tab controller is clicked', async () => {
  render(<Basic.Component />);
  const tab = screen.getAllByText('Keyboard Settings')[0];
  await user.click(tab);
  expect(screen.getAllByText(/Customize the key bindings/)[0]).toBeVisible();
});

test('allows tab navigation via keyboard', async () => {
  render(<Basic.Component />);
  const firstTab = screen.getAllByText('Mouse Settings')[0];

  await user.click(firstTab);
  await user.keyboard('{ArrowRight}');

  expect(screen.getAllByText('Keyboard Settings')[0]).toHaveFocus();
});

test('tabs have correct ARIA roles', () => {
  render(<Basic.Component />);

  const tabs = screen.getAllByRole('tab');
  expect(tabs.length).toBeGreaterThanOrEqual(3);

  const tabpanel = screen.getAllByRole('tabpanel')[0];
  expect(tabpanel).toBeInTheDocument();
});

test('tablist has correct container structure', () => {
  render(<Basic.Component />);

  const tablist = screen.getAllByRole('tablist')[0];
  expect(tablist).toBeInTheDocument();
  expect(tablist).toHaveAttribute('aria-label', 'Input settings');
});

test('supports render prop children on Tabs.Item', async () => {
  render(<WithRenderProps.Component />);
  const securityTab = screen.getAllByRole('tab', { name: 'Security' })[0];

  expect(
    screen.getAllByRole('tab', { name: 'General (current)' })[0]
  ).toBeInTheDocument();
  expect(securityTab).toBeInTheDocument();

  await user.click(securityTab);

  expect(
    screen.getAllByRole('tab', { name: 'Security (current)' })[0]
  ).toBeInTheDocument();
  expect(
    screen.getAllByRole('tab', { name: 'General' })[0]
  ).toBeInTheDocument();
});

describe('disabled on Tabs.Item', () => {
  const renderTabs = (props: Partial<TabProps>) =>
    render(
      <MarigoldProvider theme={theme}>
        <Tabs aria-label="Settings">
          <Tabs.List>
            <Tabs.Item id="profile">Profile</Tabs.Item>
            <Tabs.Item id="billing" {...props}>
              Billing
            </Tabs.Item>
          </Tabs.List>
          <Tabs.Panel id="profile">Profile panel</Tabs.Panel>
          <Tabs.Panel id="billing">Billing panel</Tabs.Panel>
        </Tabs>
      </MarigoldProvider>
    );
  const billing = () => screen.getByRole('tab', { name: 'Billing' });

  test('disabled disables the tab', () => {
    renderTabs({ disabled: true });
    expect(billing()).toHaveAttribute('aria-disabled', 'true');
  });

  test('isDisabled still disables the tab', () => {
    renderTabs({ isDisabled: true });
    expect(billing()).toHaveAttribute('aria-disabled', 'true');
  });

  test('disabled wins over isDisabled', () => {
    renderTabs({ disabled: false, isDisabled: true });
    expect(billing()).not.toHaveAttribute('aria-disabled');
  });
});
