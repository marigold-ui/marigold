import { render, screen } from '@testing-library/react';
import { Provider } from 'react-aria-components/slots';
import { MediaContext } from './Context';
import { Basic } from './Media.stories';

const getMedia = () =>
  // eslint-disable-next-line testing-library/no-node-access
  screen.getByRole('img').parentElement!;

test('does not bleed by default', () => {
  render(<Basic.Component />);

  expect(getMedia()).not.toHaveAttribute('data-bleed');
});

test('marks a bled media so its container can place it', () => {
  render(<Basic.Component bleed />);

  expect(getMedia()).toHaveAttribute('data-bleed', 'true');
});

test('takes its className from a container context', () => {
  render(
    <Provider values={[[MediaContext, { className: 'from-container' }]]}>
      <Basic.Component />
    </Provider>
  );

  expect(getMedia()).toHaveClass('from-container');
});

test('takes `bleed` from a container context', () => {
  render(
    <Provider values={[[MediaContext, { bleed: true }]]}>
      <Basic.Component />
    </Provider>
  );

  expect(getMedia()).toHaveAttribute('data-bleed', 'true');
});

test('a local `bleed` wins over the container context', () => {
  render(
    <Provider values={[[MediaContext, { bleed: true }]]}>
      <Basic.Component bleed={false} />
    </Provider>
  );

  expect(getMedia()).not.toHaveAttribute('data-bleed');
});

test('ignores the container context with slot={null}', () => {
  render(
    <Provider values={[[MediaContext, { className: 'from-container' }]]}>
      <Basic.Component slot={null} />
    </Provider>
  );

  expect(getMedia()).not.toHaveClass('from-container');
});
