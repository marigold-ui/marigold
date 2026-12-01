import { render, screen, waitFor } from '@testing-library/react';
import { createRef } from 'react';
import { Basic, Rounded, Sizes } from './Skeleton.stories';

// Placeholders are aria-hidden, so they only show up with `hidden: true`.
const getSkeletons = () =>
  screen
    .getAllByRole('generic', { hidden: true })
    .filter(el => el.getAttribute('aria-hidden') === 'true');

test('hides the placeholder from assistive technology', () => {
  render(<Basic.Component />);

  const [skeleton] = getSkeletons();

  expect(skeleton).toBeEmptyDOMElement();
  expect(screen.queryAllByRole('generic')).not.toContain(skeleton);
});

test('sizes itself from width and height', () => {
  render(<Basic.Component width="1/2" height={6} />);

  const [skeleton] = getSkeletons();

  expect(skeleton.style.getPropertyValue('--width')).toBe(
    'calc((1 / 2) * 100%)'
  );
  expect(skeleton.style.getPropertyValue('--height')).toBe(
    'calc(var(--spacing) * 6)'
  );
});

test('rejects content-based sizes, which draw nothing on an empty box', () => {
  render(
    <>
      {/* @ts-expect-error - a content-based width gives a placeholder no width */}
      <Basic.Component width="fit" />
      {/* @ts-expect-error - a content-based height gives a placeholder no height */}
      <Basic.Component height="auto" />
    </>
  );

  expect(getSkeletons()).toHaveLength(2);
});

test('defaults to full width and one line of text', () => {
  render(<Sizes.Component />);

  // The second placeholder in the story sets neither width nor height.
  const skeleton = getSkeletons()[1];

  expect(skeleton.style.getPropertyValue('--width')).toBe('100%');
  expect(skeleton.style.getPropertyValue('--height')).toBe(
    'calc(var(--spacing) * 4)'
  );
});

test('styles the rounded variant differently from the default', () => {
  render(<Rounded.Component />);

  const [avatar, line] = getSkeletons();

  expect(avatar.className).not.toBe(line.className);
});

test('forwards the ref to the placeholder', () => {
  const ref = createRef<HTMLDivElement>();
  render(<Basic.Component ref={ref} />);

  const [skeleton] = getSkeletons();

  expect(ref.current).toBe(skeleton);
});

test('pulses a skeleton added later in step with the first', async () => {
  const { rerender } = render(<Basic.Component />);
  // Long enough apart that unsynced pulses would visibly differ.
  await new Promise(resolve => setTimeout(resolve, 500));

  rerender(
    <>
      <Basic.Component />
      <Basic.Component />
    </>
  );

  const [first, late] = getSkeletons().map(
    skeleton => skeleton.getAnimations()[0]
  );
  expect(first).toBeDefined();
  expect(late.currentTime).toBe(first.currentTime);
});

test('pulses a skeleton revealed later in step with a visible one', async () => {
  const tree = (hidden: boolean) => (
    <>
      <Basic.Component />
      <div style={{ display: hidden ? 'none' : 'block' }}>
        <Basic.Component />
      </div>
    </>
  );
  const { rerender } = render(tree(true));
  // Long enough apart that unsynced pulses would visibly differ.
  await new Promise(resolve => setTimeout(resolve, 500));

  rerender(tree(false));

  const [first, revealed] = getSkeletons().map(
    skeleton => skeleton.getAnimations()[0]
  );
  expect(revealed).toBeDefined();
  await waitFor(() => expect(revealed.currentTime).toBe(first.currentTime));
});

test('renders where the Web Animations API is missing, as in jsdom', () => {
  const original = Object.getOwnPropertyDescriptor(
    Element.prototype,
    'getAnimations'
  )!;
  Object.defineProperty(Element.prototype, 'getAnimations', {
    configurable: true,
    value: undefined,
  });

  try {
    render(<Basic.Component />);

    expect(getSkeletons()).toHaveLength(1);
  } finally {
    Object.defineProperty(Element.prototype, 'getAnimations', original);
  }
});
