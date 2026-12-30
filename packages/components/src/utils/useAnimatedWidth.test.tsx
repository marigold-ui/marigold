import { render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { vi } from 'vitest';
import { commands } from 'vitest/browser';
import { nextFrames } from '../test.utils';
import { useAnimatedWidth } from './useAnimatedWidth';

const Harness = ({ content }: { content: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  useAnimatedWidth(ref);
  return (
    <div ref={ref} data-testid="bar" style={{ width: 'max-content' }}>
      <div data-testid="content" style={{ width: content, height: 10 }} />
    </div>
  );
};

afterEach(async () => {
  await commands.emulateReducedMotion(null);
});

test('does not animate on mount', () => {
  render(<Harness content={100} />);

  expect(screen.getByTestId('bar').getAnimations()).toHaveLength(0);
});

test('animates from the old to the new width when the content changes', () => {
  const { rerender } = render(<Harness content={100} />);

  rerender(<Harness content={200} />);

  const [animation] = screen.getByTestId('bar').getAnimations();
  const keyframes = (animation.effect as KeyframeEffect).getKeyframes();
  expect(keyframes.map(({ width }) => width)).toEqual(['100px', '200px']);
});

test('settles at the natural width', async () => {
  const { rerender } = render(<Harness content={100} />);
  const bar = screen.getByTestId('bar');

  rerender(<Harness content={200} />);
  await Promise.all(bar.getAnimations().map(({ finished }) => finished));

  expect(bar.offsetWidth).toBe(200);
  expect(bar.getAnimations()).toHaveLength(0);
});

test('continues from the current width when the content changes again', () => {
  const { rerender } = render(<Harness content={100} />);
  const bar = screen.getByTestId('bar');
  rerender(<Harness content={200} />);
  const [first] = bar.getAnimations();
  first.pause();
  first.currentTime = 50;
  first.play();
  const midway = bar.offsetWidth;

  rerender(<Harness content={300} />);

  const animations = bar.getAnimations();
  const [from, to] = (animations[0].effect as KeyframeEffect).getKeyframes();
  expect(animations).toHaveLength(1);
  expect(midway).toBeGreaterThan(100);
  expect(parseFloat(String(from.width))).toBeCloseTo(midway, -1);
  expect(to.width).toBe('300px');
});

test('starts from a width that changed without a render', async () => {
  const { rerender } = render(<Harness content={100} />);
  await nextFrames();
  screen.getByTestId('content').style.width = '150px';
  await nextFrames();

  rerender(<Harness content={200} />);

  const [animation] = screen.getByTestId('bar').getAnimations();
  const [from] = (animation.effect as KeyframeEffect).getKeyframes();
  expect(from.width).toBe('150px');
});

test('does not animate when a render keeps the width', () => {
  const { rerender } = render(<Harness content={100} />);

  rerender(<Harness content={100} />);

  expect(screen.getByTestId('bar').getAnimations()).toHaveLength(0);
});

test('does not animate under reduced motion', async () => {
  await commands.emulateReducedMotion('reduce');
  const { rerender } = render(<Harness content={100} />);

  rerender(<Harness content={200} />);

  expect(screen.getByTestId('bar').getAnimations()).toHaveLength(0);
});

test('does not trigger a ResizeObserver loop error', async () => {
  const onError = vi.fn();
  window.addEventListener('error', onError);
  const { rerender } = render(<Harness content={100} />);
  const observer = new ResizeObserver(() => {});
  observer.observe(screen.getByTestId('bar'));
  await nextFrames();

  rerender(<Harness content={200} />);
  await nextFrames();

  observer.disconnect();
  window.removeEventListener('error', onError);
  expect(onError).not.toHaveBeenCalled();
});
