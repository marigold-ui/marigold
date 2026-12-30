import { render, screen } from '@testing-library/react';
import { ThemeProvider, defaultTheme } from '@marigold/system';
import { Scrollable } from './Scrollable';
import { Basic } from './Scrollable.stories';

test('should be rendered', () => {
  render(
    <Basic.Component data-testid="scroll">
      <div>something</div>
    </Basic.Component>
  );
  const scroll = screen.getByTestId('scroll');

  expect(scroll).toBeInTheDocument();
  expect(scroll).toBeValid();
});

test('should have classNames', () => {
  render(
    <Basic.Component data-testid="scroll" width="1/5">
      <div>something</div>
    </Basic.Component>
  );
  const scroll = screen.getByTestId('scroll');

  expect(scroll.className).toMatchInlineSnapshot(
    `"sticky h-(--height) w-(--width) overflow-auto overscroll-auto ui-scroll-mask"`
  );
  // A fractional width maps to the fractional calc value.
  expect(scroll.style.getPropertyValue('--width')).toBe('calc((1 / 5) * 100%)');
  expect(scroll).toBeValid();
});

test('support width and height prop', () => {
  render(
    <Basic.Component data-testid="scroll" width="1/2" height="200px">
      <div>something</div>
    </Basic.Component>
  );
  const scroll = screen.getByTestId('scroll');

  expect(scroll.className).toMatchInlineSnapshot(
    `"sticky h-(--height) w-(--width) overflow-auto overscroll-auto ui-scroll-mask"`
  );
  expect(scroll.style.getPropertyValue('--width')).toBe('calc((1 / 2) * 100%)');
  expect(scroll.style.getPropertyValue('--height')).toBe('200px');
});

test('renders without a fade when the theme has no Scrollable styles', () => {
  render(
    <ThemeProvider theme={defaultTheme}>
      <Scrollable role="region" aria-label="Scroll area" />
    </ThemeProvider>
  );

  expect(screen.getByRole('region').className).toMatchInlineSnapshot(
    `"sticky h-(--height) w-(--width) overflow-auto overscroll-auto"`
  );
});
