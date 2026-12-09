import type { ReactElement } from 'react';
import { renderToString } from 'react-dom/server';
import { theme } from '@marigold/theme-rui';
import { MarigoldProvider } from '../Provider/MarigoldProvider';
import { Basic } from './Sidebar.stories';
import { Rail } from './SidebarRail.stories';

/**
 * Regression guard for DST-2050. `useSmallScreen` reports a large screen on
 * the server, so the server-rendered HTML always holds the desktop aside, and
 * a small screen paints it until hydration swaps in the drawer. Without a
 * width below `sm` it took a grid column and squeezed the page to a sliver.
 * The aside has to be hidden by CSS already in that HTML. The breakpoint itself
 * is tested in the browser by the `HideByBreakpoint` story of Stack.
 */

const serverAside = (element: ReactElement) => {
  const template = document.createElement('template');
  template.innerHTML = renderToString(
    <MarigoldProvider theme={theme}>{element}</MarigoldProvider>
  );
  // `template` content lives in its own document, which DOM matchers such as
  // `toHaveClass` reject, so the classes are read off as strings.
  const aside = template.content.querySelector('aside');
  return aside ? [...aside.classList] : null;
};

test.each([
  ['Sidebar', Basic],
  ['Sidebar.Rail', Rail],
])(
  '%s server-renders its desktop aside hidden below sm',
  (_, { Component }) => {
    expect(serverAside(<Component />)).toContain('max-sm:hidden');
  }
);
