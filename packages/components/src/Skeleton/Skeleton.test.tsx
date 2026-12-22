import { render, screen, waitFor } from '@testing-library/react';
import { createRef } from 'react';
import { Basic, Rounded, Sizes } from './Skeleton.stories';

// Placeholders are aria-hidden, so they only show up with `hidden: true`.
const getSkeletons = () =>
  screen
    .getAllByRole('generic', { hidden: true })
    .filter(el => el.getAttribute('aria-hidden') === 'true');

// Long enough that an unsynced pulse would be a fifth of a cycle off.
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Where in its cycle a skeleton's pulse is, from 0 to 1.
const phaseOf = (skeleton: HTMLElement) =>
  skeleton.getAnimations()[0]?.effect?.getComputedTiming().progress ?? NaN;

// Distance between two phases, across the wrap from 1 back to 0.
const phaseGap = (a: number, b: number) => {
  const gap = Math.abs(a - b) % 1;
  return Math.min(gap, 1 - gap);
};

// Two frames of a 2s pulse, which nobody can see.
const IN_STEP = 0.05;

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

test('defaults to a full-width text bar from the theme', () => {
  render(<Sizes.Component />);

  // The first placeholder in the story is a third wide, the second sets
  // neither width nor height.
  const [third, skeleton] = getSkeletons();

  expect(skeleton.getAttribute('style') ?? '').not.toMatch(/--width|--height/);
  expect(skeleton.getBoundingClientRect().width).toBeCloseTo(
    third.getBoundingClientRect().width * 3,
    0
  );
  expect(skeleton.getBoundingClientRect().height).toBe(16);
});

test('lets width and height override the size of the variant', () => {
  render(<Basic.Component variant="button" width={40} height={12} />);

  const { width, height } = getSkeletons()[0].getBoundingClientRect();

  expect(width).toBe(160);
  expect(height).toBe(48);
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
  await wait(400);

  rerender(
    <>
      <Basic.Component />
      <Basic.Component />
    </>
  );

  const [first, late] = getSkeletons();
  await waitFor(() =>
    expect(phaseGap(phaseOf(first), phaseOf(late))).toBeLessThan(IN_STEP)
  );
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
  await wait(400);

  rerender(tree(false));

  const [first, revealed] = getSkeletons();
  await waitFor(() =>
    expect(phaseGap(phaseOf(first), phaseOf(revealed))).toBeLessThan(IN_STEP)
  );
});

test('renders where the document timeline is missing, as in jsdom', () => {
  const original = Object.getOwnPropertyDescriptor(
    Document.prototype,
    'timeline'
  )!;
  Object.defineProperty(Document.prototype, 'timeline', {
    configurable: true,
    get: () => undefined,
  });

  try {
    render(<Basic.Component />);

    expect(getSkeletons()).toHaveLength(1);
  } finally {
    Object.defineProperty(Document.prototype, 'timeline', original);
  }
});
