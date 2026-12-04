import type { ReactElement } from 'react';
import { renderToString } from 'react-dom/server';
import { Aside } from '../Aside/Aside';
import { Center } from '../Center/Center';
import { Columns } from '../Columns/Columns';
import { Container } from '../Container/Container';
import { Grid } from '../Grid/Grid';
import { Inline } from '../Inline/Inline';
import { Inset } from '../Inset/Inset';
import { Scrollable } from '../Scrollable/Scrollable';
import { Stack } from '../Stack/Stack';
import { Tiles } from '../Tiles/Tiles';
import type { HideProp } from './styleProps';

/**
 * `hideBelow` and `hideAbove` are plain CSS classes, so the server-rendered
 * HTML already carries them and the first paint is correct before hydration.
 * This renders every layout component to a string, never in the DOM, and
 * checks the classes sit on its root element. The breakpoint behaviour itself
 * is tested in the browser by the `HideByBreakpoint` story of Stack.
 */

const layouts: Record<string, (props: HideProp) => ReactElement> = {
  Stack: props => <Stack {...props}>content</Stack>,
  Inline: props => <Inline {...props}>content</Inline>,
  Columns: props => (
    <Columns columns={[1]} {...props}>
      <div>content</div>
    </Columns>
  ),
  Tiles: props => <Tiles {...props}>content</Tiles>,
  Inset: props => <Inset {...props}>content</Inset>,
  Center: props => <Center {...props}>content</Center>,
  Aside: props => (
    <Aside {...props}>
      <div>side</div>
      <div>content</div>
    </Aside>
  ),
  Container: props => <Container {...props}>content</Container>,
  Grid: props => (
    <Grid areas={['a']} columns={[1]} rows={[1]} {...props}>
      content
    </Grid>
  ),
  Scrollable: props => <Scrollable {...props}>content</Scrollable>,
};

const rootClasses = (element: ReactElement) => {
  const template = document.createElement('template');
  template.innerHTML = renderToString(element);
  const root = template.content.firstElementChild;
  return root ? [...root.classList] : [];
};

describe.each(Object.entries(layouts))('%s', (_, render) => {
  test('hideBelow adds max-*:hidden to the server-rendered root', () => {
    expect(rootClasses(render({ hideBelow: 'sm' }))).toContain('max-sm:hidden');
  });

  test('hideAbove adds *:hidden to the server-rendered root', () => {
    expect(rootClasses(render({ hideAbove: 'sm' }))).toContain('sm:hidden');
  });

  test('both props together add both classes', () => {
    const classes = rootClasses(render({ hideBelow: 'md', hideAbove: 'xl' }));

    expect(classes).toContain('max-md:hidden');
    expect(classes).toContain('xl:hidden');
  });

  test('without the props, no hidden class is added', () => {
    expect(rootClasses(render({})).some(c => c.endsWith(':hidden'))).toBe(
      false
    );
  });
});
