/**
 * Contrast measurement for story tests that assert a *visual* state carries
 * enough contrast to be perceivable -- focus rings, in particular.
 *
 * Browser-only: reads computed styles and composites through a canvas, so it
 * belongs to the story tests (real browser via Playwright), not to the jsdom
 * unit tests. Kept out of `index.ts`; this is internal test tooling.
 */
import { expect } from 'storybook/test';

/**
 * WCAG 1.4.11: visual information required to identify a state needs 3:1
 * against adjacent colors. A focus indicator is such a state.
 */
export const WCAG_NON_TEXT = 3;

/**
 * WCAG 1.4.3: text below 18pt (14pt bold) needs 4.5:1 against its background.
 */
export const WCAG_TEXT = 4.5;

/**
 * Agreed weights for the control edge. A floor, not an equality, so the token
 * can be tuned upward and an unresolved relative color still fails at 1:1. The
 * disabled step is a band: gone below it, still live above.
 */
export const CONTROL_EDGE_MIN = 2.1;
export const DISABLED_EDGE_BAND = [1.3, 2.0] as const;
export const DISABLED_INK_MIN = 1.8;

/**
 * Every painted background from the page down to `element`, bottom layer first.
 * Walked rather than assumed: menu items are transparent, the Menu container is
 * transparent, and the Popover is what actually paints the surface.
 */
export const paintedGround = (element: HTMLElement | null) => {
  const layers: string[] = [];
  for (let node = element; node; node = node.parentElement) {
    const background = getComputedStyle(node).backgroundColor;
    if (background !== 'rgba(0, 0, 0, 0)' && background !== 'transparent') {
      layers.unshift(background);
    }
  }
  return layers;
};

let pixel: CanvasRenderingContext2D | undefined;

/** One 1x1 canvas, made on first use: ~167us per call becomes ~3us reused. */
const surface = () => {
  if (!pixel) {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    pixel = canvas.getContext('2d', { willReadFrequently: true })!;
  }

  return pixel;
};

/**
 * Composite the layers onto white and read the pixel back, so alpha, oklch and
 * color-space conversion are resolved by the browser instead of by us.
 */
export const flatten = (layers: readonly string[]) => {
  const context = surface();
  context.fillStyle = '#fff';
  context.fillRect(0, 0, 1, 1);
  for (const layer of layers) {
    context.fillStyle = layer;
    context.fillRect(0, 0, 1, 1);
  }
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return [r!, g!, b!] as const;
};

/**
 * Paints a computed colour onto a transparent pixel and reads its alpha back,
 * so the check holds whatever colour syntax the browser serialises to.
 */
export const alphaOf = (color: string) => {
  const context = surface();
  context.clearRect(0, 0, 1, 1);
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  return context.getImageData(0, 0, 1, 1).data[3]!;
};

export const contrast = (a: readonly number[], b: readonly number[]) => {
  const luminance = (rgb: readonly number[]) => {
    const [r, g, b] = rgb.map(value => {
      const channel = value! / 255;
      return channel <= 0.03928
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high! + 0.05) / (low! + 0.05);
};

/** Contrast of one layer against its ground, both sides flattened. */
export const contrastOn = (ground: readonly string[], layer: string) =>
  contrast(flatten([...ground, layer]), flatten(ground));

/**
 * Contrast of an element's border against what is painted beneath it. Guards
 * the ground walk: an empty stack measures 1:1 against itself.
 */
export const edgeContrast = (element: HTMLElement) => {
  const ground = paintedGround(element.parentElement);

  expect(ground.length).toBeGreaterThan(0);

  return contrastOn(ground, getComputedStyle(element).borderColor);
};

/** Contrast of an element's ink against its own fill, which joins the ground. */
export const inkContrast = (element: HTMLElement) => {
  const ground = paintedGround(element.parentElement);

  expect(ground.length).toBeGreaterThan(0);

  const { backgroundColor, color } = getComputedStyle(element);

  return contrastOn([...ground, backgroundColor], color);
};

// Split on top-level commas only -- color functions contain their own.
const shadowLayers = (boxShadow: string) =>
  boxShadow.split(/,(?![^(]*\))/).map(shadow => shadow.trim());

const colorOf = (shadow?: string) =>
  shadow?.match(/(?:oklch|oklab|rgba?|color)\([^)]*\)|#[0-9a-f]{3,8}/i)?.[0];

/** Asserts the 1px `ui-state-focus` ring clears 3:1 against the ground. */
export const expectFocusRingContrast = (element: HTMLElement) => {
  const { boxShadow } = getComputedStyle(element);
  // Color from the shadow, not `--ui-border-color`: a custom property keeps its
  // minified source text (`oklch(52% .008 54)`), the shadow is normalized.
  const color = colorOf(
    shadowLayers(boxShadow).find(
      shadow => !shadow.includes('inset') && shadow.endsWith(' 0px 0px 0px 1px')
    )
  );
  expect(color, `no 1px focus ring in box-shadow: ${boxShadow}`).toBeTruthy();

  const ground = paintedGround(element.parentElement);
  expect(ground.length).toBeGreaterThan(0);

  const ratio = contrastOn(ground, color!);
  expect(
    ratio,
    `focus ring is ${ratio.toFixed(2)}:1, needs ${WCAG_NON_TEXT}:1`
  ).toBeGreaterThanOrEqual(WCAG_NON_TEXT);
};

/**
 * The inset `box-shadow` layer `ui-state-focus-item` paints, and the color in
 * it. Returns `undefined` for either part that is missing so callers can assert
 * on it with a useful message.
 */
export const insetFocusRing = (element: HTMLElement) => {
  const { boxShadow } = getComputedStyle(element);
  const ring = shadowLayers(boxShadow).find(shadow => shadow.includes('inset'));

  return { boxShadow, ring, color: colorOf(ring) };
};

/**
 * Asserts the element paints an inset focus ring that clears 3:1 against both
 * adjacent colors: its own fill inside the ring and its parent's ground outside.
 */
export const expectInsetFocusRingContrast = (element: HTMLElement) => {
  const { boxShadow, ring, color } = insetFocusRing(element);
  expect(ring, `no inset focus ring in box-shadow: ${boxShadow}`).toBeTruthy();
  expect(color, `no color found in shadow: ${ring}`).toBeTruthy();

  const outside = paintedGround(element.parentElement);
  expect(outside.length).toBeGreaterThan(0);

  for (const [side, ground] of [
    ['inside', paintedGround(element)],
    ['outside', outside],
  ] as const) {
    const ratio = contrastOn(ground, color!);
    expect(
      ratio,
      `focus ring vs ${side} is ${ratio.toFixed(2)}:1, needs ${WCAG_NON_TEXT}:1`
    ).toBeGreaterThanOrEqual(WCAG_NON_TEXT);
  }
};

/** Asserts a focus outline clears 3:1 against the ground inside and outside it. */
export const expectOutlineFocusRingContrast = (element: HTMLElement) => {
  const { outlineStyle, outlineColor } = getComputedStyle(element);
  expect(outlineStyle, 'no focus outline').not.toBe('none');

  const outside = paintedGround(element.parentElement);
  expect(outside.length).toBeGreaterThan(0);

  for (const [side, ground] of [
    ['inside', paintedGround(element)],
    ['outside', outside],
  ] as const) {
    const ratio = contrastOn(ground, outlineColor);
    expect(
      ratio,
      `focus outline vs ${side} is ${ratio.toFixed(2)}:1, needs ${WCAG_NON_TEXT}:1`
    ).toBeGreaterThanOrEqual(WCAG_NON_TEXT);
  }
};

/**
 * Asserts the ring a focused Table row draws through its cells' `::before`
 * border clears 3:1 against the cell's ground. Sticky cells cover a row
 * outline, so the row's ring lives on the cells and needs its own reader.
 */
export const expectRowRingContrast = (cell: HTMLElement) => {
  const { borderTopColor, borderTopWidth } = getComputedStyle(cell, '::before');
  expect(borderTopWidth, 'no row ring on the cell').not.toBe('0px');

  const ground = paintedGround(cell);
  expect(ground.length).toBeGreaterThan(0);

  const ratio = contrastOn(ground, borderTopColor);
  expect(
    ratio,
    `row ring is ${ratio.toFixed(2)}:1, needs ${WCAG_NON_TEXT}:1`
  ).toBeGreaterThanOrEqual(WCAG_NON_TEXT);
};

/**
 * The alpha of a computed colour, from `rgba(r, g, b, a)` or a `… / a)` form
 * such as `oklab(l a b / a)`. Opaque when it has neither.
 */
export const alpha = (color: string) => {
  const match =
    color.match(/\/\s*([\d.]+)(%?)\s*\)$/) ??
    color.match(/^rgba\((?:[^,]+,){3}\s*([\d.]+)()\)$/);
  if (!match) return 1;
  return match[2] === '%' ? Number(match[1]) / 100 : Number(match[1]);
};
