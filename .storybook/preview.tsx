import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/react-vite';
import addonTestCodegen from 'storybook-addon-test-codegen';
import { MINIMAL_VIEWPORTS } from 'storybook/viewport';
import { isChromatic } from './chromatic.js';
import withMarigoldProviders from './decorators.js';
// @ts-expect-error - CSS side-effect import handled by Vite bundler
import './styles.css';

// Chromatic freezes animations at their last frame, which would pin scroll-driven
// styles, such as the Dialog's seams and the scroll fades, whatever the scroll
// position. `styles.css` swaps them for their fallback under this flag.
if (isChromatic) {
  document.documentElement.dataset.chromatic = '';

  // RAC's Sheet slides in with a JS smooth scroll that the `prefersReducedMotion`
  // parameter below doesn't stop, so a tray is captured below the screen. Forcing
  // the query makes it jump into place. The ActionBar's width animation asks for it
  // too, and is captured at its final width.
  const matchMedia = window.matchMedia.bind(window);
  window.matchMedia = query => {
    const list = matchMedia(query);
    if (query === '(prefers-reduced-motion: reduce)') {
      Object.defineProperty(list, 'matches', { value: true });
    }

    return list;
  };
}

// Storybook viewports only accept fixed pixel values, so we can't use the
// theme's rem-based `sm` breakpoint directly. 639px = 40rem - 1px (at the
// default 16px root font size), ensuring this viewport triggers `(width < 40rem)`.
/** Phone width for Chromatic's `viewports`, which ignores the viewport global. */
export const smallScreenWidth = 639;

const customViewports = {
  extraSmallScreen: {
    name: 'Extra Small Screen (320px)',
    styles: {
      width: '320px',
      height: '568px',
    },
    type: 'mobile' as const,
  },
  smallScreen: {
    name: `Small Screen (${smallScreenWidth}px)`,
    styles: {
      width: `${smallScreenWidth}px`,
      height: '900px',
    },
    type: 'mobile' as const,
  },
};

export default definePreview({
  addons: [addonA11y(), addonDocs(), addonTestCodegen()],
  parameters: {
    layout: 'padded',
    chromatic: {
      pauseAnimationAtEnd: true,
      prefersReducedMotion: 'reduce',
    },
    viewport: {
      options: {
        ...MINIMAL_VIEWPORTS,
        ...customViewports,
      },
    },
    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo',
    },
    options: {
      storySort: {
        method: 'alphabetical',
      },
    },
    controls: { expanded: true },
    docs: {
      codePanel: true,
    },
  },
  decorators: withMarigoldProviders,
  loaders: [
    () =>
      Promise.race([
        Promise.all([
          document.fonts.load('1em InterVariable'),
          document.fonts.load('1em Inter'),
        ]),
        new Promise(resolve => setTimeout(resolve, 3000)),
      ]).catch(() => {}),
  ],
});
