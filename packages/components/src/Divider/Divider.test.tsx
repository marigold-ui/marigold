import { render, screen } from '@testing-library/react';
import { Basic, Bold, Vertical, VerticalAndBold } from './Divider.stories';

test('renders as hr element', () => {
  render(<Basic.Component data-testid="divider" />);
  const divider = screen.getByTestId('divider');

  expect(divider).toBeInstanceOf(HTMLHRElement);
});

test('applies border-none base class', () => {
  render(<Basic.Component data-testid="divider" />);
  const divider = screen.getByTestId('divider');

  expect(divider).toHaveClass('border-none');
});

test('bold variant has different styling than default', () => {
  const { unmount } = render(<Basic.Component data-testid="divider-default" />);
  const defaultDivider = screen.getByTestId('divider-default');
  const defaultClasses = defaultDivider.className;
  unmount();

  render(<Bold.Component data-testid="divider-bold" />);
  const boldDivider = screen.getByTestId('divider-bold');

  expect(boldDivider.className).not.toBe(defaultClasses);
});

test('default orientation applies horizontal classes', () => {
  render(<Basic.Component data-testid="divider" />);
  const divider = screen.getByTestId('divider');

  expect(divider).toHaveClass(
    'h-px',
    'min-w-[calc(100%+2*var(--divider-mx,0px))]'
  );
});

test('vertical orientation applies vertical classes', () => {
  render(<Vertical.Component data-testid="divider" />);
  const divider = screen.getByTestId('divider');

  expect(divider).toHaveClass('min-h-8', 'w-px');
});

test('bold variant styles apply with vertical orientation', () => {
  render(<VerticalAndBold.Component data-testid="divider" />);
  const divider = screen.getByTestId('divider');

  expect(divider).toHaveClass('min-h-8', 'w-0.5');
});

test('does not leak size prop to the DOM', () => {
  render(<Basic.Component data-testid="divider" size="custom" />);
  const divider = screen.getByTestId('divider');

  expect(divider).not.toHaveAttribute('size');
});
