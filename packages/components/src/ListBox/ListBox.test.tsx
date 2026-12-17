import { render, screen } from '@testing-library/react';
import { theme } from '@marigold/theme-rui';
import { MarigoldProvider } from '../Provider/MarigoldProvider';
import { ListBox } from './ListBox';
import { WithDescription, WithDisabledItem } from './ListBox.stories';
import type { ListBoxItemProps } from './ListBoxItem';

test('exposes label/description as first-class slots without descendant selectors', () => {
  render(<WithDescription.Component />);

  const description = screen.getByText('Anyone with the link can view.');

  // Theme classNames (including the grid positioning that previously lived
  // in a descendant selector on `item`) are applied directly on the slot element.
  expect(description).toHaveClass(
    'col-start-2',
    'row-start-2',
    'text-xs',
    'text-secondary'
  );
});

test('preserves RAC aria-describedby wiring after merging classNames', () => {
  render(<WithDescription.Component />);

  const option = screen.getAllByRole('option')[0];
  const describedById = option.getAttribute('aria-describedby');

  // RAC injects `descriptionProps` (carrying the `id`) into TextContext;
  // the merge step must keep it intact for screen readers.
  expect(describedById).toBeTruthy();

  const description = screen.getByText('Anyone with the link can view.');
  expect(description).toHaveAttribute('id', describedById);
});

const renderItem = (props: Partial<ListBoxItemProps>) =>
  render(
    <MarigoldProvider theme={theme}>
      <ListBox aria-label="Visibility" selectionMode="single">
        <ListBox.Item id="private" {...props}>
          Private
        </ListBox.Item>
      </ListBox>
    </MarigoldProvider>
  );

describe('disabled on ListBox.Item', () => {
  const item = () => screen.getByRole('option', { name: 'Private' });

  test('disabled disables the item', () => {
    render(<WithDisabledItem.Component />);
    expect(item()).toHaveAttribute('aria-disabled', 'true');
  });

  // `isDisabled` and precedence cannot be set through the story (the item is
  // fixed), so these render the smallest possible tree.
  test('isDisabled still disables the item', () => {
    renderItem({ isDisabled: true });
    expect(item()).toHaveAttribute('aria-disabled', 'true');
  });

  test('disabled wins over isDisabled', () => {
    renderItem({ disabled: false, isDisabled: true });
    expect(item()).not.toHaveAttribute('aria-disabled');
  });
});
