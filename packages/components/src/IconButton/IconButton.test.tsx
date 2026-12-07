import { render, screen } from '@testing-library/react';
import { Basic } from './IconButton.stories';

test('has base styles', () => {
  render(<Basic.Component />);
  const button = screen.getByRole('button');

  expect(button).toHaveClass('shrink-0 cursor-pointer outline-0');
});

test('supports variant prop', () => {
  render(<Basic.Component variant="navigation" />);
  const button = screen.getByRole('button');

  expect(button).toBeInTheDocument();
});

describe('disabled and loading on IconButton', () => {
  const button = () => screen.getByRole('button');

  test('disabled disables the button', () => {
    render(<Basic.Component disabled />);
    expect(button()).toBeDisabled();
  });

  test('isDisabled still disables the button', () => {
    render(<Basic.Component isDisabled />);
    expect(button()).toBeDisabled();
  });

  test('disabled wins over isDisabled', () => {
    render(<Basic.Component disabled={false} isDisabled />);
    expect(button()).toBeEnabled();
  });

  test('loading marks the button pending', () => {
    render(<Basic.Component loading />);
    expect(button()).toHaveAttribute('data-pending', 'true');
  });

  test('isPending still marks the button pending', () => {
    render(<Basic.Component isPending />);
    expect(button()).toHaveAttribute('data-pending', 'true');
  });

  test('loading wins over isPending', () => {
    render(<Basic.Component loading={false} isPending />);
    expect(button()).not.toHaveAttribute('data-pending');
  });
});
