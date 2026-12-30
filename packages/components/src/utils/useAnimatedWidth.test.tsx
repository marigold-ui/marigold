import { render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { vi } from 'vitest';
import { useAnimatedWidth } from './useAnimatedWidth';

const Harness = ({ content }: { content: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  useAnimatedWidth(ref);
  return (
    <div ref={ref} data-testid="bar" style={{ width: 'max-content' }}>
      <div style={{ width: content, height: 10 }} />
    </div>
  );
};

const nextFrame = () =>
  new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

const setReducedMotion = (matches: boolean) =>
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches } as MediaQueryList);

afterEach(() => {
  vi.restoreAllMocks();
});

test('does not animate on mount', () => {
  setReducedMotion(false);

  render(<Harness content={100} />);

  expect(screen.getByTestId('bar').getAnimations()).toHaveLength(0);
});

test('animates from the old to the new width when the content changes', () => {
  setReducedMotion(false);
  const { rerender } = render(<Harness content={100} />);

  rerender(<Harness content={200} />);

  const [animation] = screen.getByTestId('bar').getAnimations();
  const keyframes = (animation.effect as KeyframeEffect).getKeyframes();
  expect(keyframes.map(({ width }) => width)).toEqual(['100px', '200px']);
});

test('settles at the natural width', async () => {
  setReducedMotion(false);
  const { rerender } = render(<Harness content={100} />);
  const bar = screen.getByTestId('bar');

  rerender(<Harness content={200} />);
  await Promise.all(bar.getAnimations().map(({ finished }) => finished));

  expect(bar.offsetWidth).toBe(200);
  expect(bar.getAnimations()).toHaveLength(0);
});

test('continues from the current width when the content changes again', () => {
  setReducedMotion(false);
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

test('does not animate when a render keeps the width', () => {
  setReducedMotion(false);
  const { rerender } = render(<Harness content={100} />);

  rerender(<Harness content={100} />);

  expect(screen.getByTestId('bar').getAnimations()).toHaveLength(0);
});

test('does not animate under reduced motion', () => {
  setReducedMotion(true);
  const { rerender } = render(<Harness content={100} />);

  rerender(<Harness content={200} />);

  expect(screen.getByTestId('bar').getAnimations()).toHaveLength(0);
});

test('does not trigger a ResizeObserver loop error', async () => {
  setReducedMotion(false);
  const onError = vi.fn();
  window.addEventListener('error', onError);
  const { rerender } = render(<Harness content={100} />);
  const observer = new ResizeObserver(() => {});
  observer.observe(screen.getByTestId('bar'));
  await nextFrame();

  rerender(<Harness content={200} />);
  await nextFrame();
  await nextFrame();

  observer.disconnect();
  window.removeEventListener('error', onError);
  expect(onError).not.toHaveBeenCalled();
});
