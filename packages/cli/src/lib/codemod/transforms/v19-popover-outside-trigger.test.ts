import { warningsOf } from '../test-helpers.js';
import { v19PopoverOutsideTrigger } from './v19-popover-outside-trigger.js';

const run = (source: string) =>
  warningsOf(v19PopoverOutsideTrigger.apply(source, 'src/App.tsx'));

describe('v19-popover-outside-trigger', () => {
  test('warns on a standalone Popover, with its line', () => {
    const warnings = run(`import { Popover } from '@marigold/components';

export const Panel = () => (
  <Popover>
    <p>Hello</p>
  </Popover>
);
`);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatch(/^Popover \(line 4\): /);
    expect(warnings[0]).toContain('`Popover.Trigger`');
    expect(warnings[0]).toContain('another component');
    expect(warnings[0]).toContain('guide A2.1');
  });

  test('does not warn inside Popover.Trigger', () => {
    expect(
      run(`import { Button, Popover } from '@marigold/components';

export const Panel = () => (
  <Popover.Trigger>
    <Button>Open</Button>
    <Popover>
      <p>Hello</p>
    </Popover>
  </Popover.Trigger>
);
`)
    ).toEqual([]);
  });

  test('does not warn when the trigger is a deeper ancestor', () => {
    expect(
      run(`import { Button, Popover } from '@marigold/components';

export const Panel = () => (
  <Popover.Trigger>
    <Button>Open</Button>
    <div>
      {open && <Popover>Hello</Popover>}
    </div>
  </Popover.Trigger>
);
`)
    ).toEqual([]);
  });

  test('warns on a Popover held in a variable, and names that case', () => {
    const warnings =
      run(`import { Button, Popover } from '@marigold/components';

export const Panel = () => {
  const panel = <Popover>Hello</Popover>;
  return (
    <Popover.Trigger>
      <Button>Open</Button>
      {panel}
    </Popover.Trigger>
  );
};
`);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatch(/^Popover \(line 4\): /);
    expect(warnings[0]).toContain('a variable');
  });

  test('follows an aliased import', () => {
    const source = (body: string) =>
      `import { Popover as Pop } from '@marigold/components';\n${body}\n`;
    expect(
      run(source('const A = () => <Pop.Trigger><Pop>Hi</Pop></Pop.Trigger>;'))
    ).toEqual([]);
    const warnings = run(source('const A = () => <Pop>Hi</Pop>;'));
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatch(/^Popover \(line 2\)/);
  });

  test("ignores another package's Popover and its trigger", () => {
    expect(
      run(`import { Popover } from 'react-aria-components';
const A = () => <Popover>Hi</Popover>;
`)
    ).toEqual([]);
  });

  test('a trigger of another package does not count', () => {
    expect(
      run(`import { Popover } from '@marigold/components';
import * as Other from 'other';
const A = () => <Other.Trigger><Popover>Hi</Popover></Other.Trigger>;
`)
    ).toHaveLength(1);
  });

  test('warns once per standalone Popover, not on the wrapped one', () => {
    const warnings =
      run(`import { Button, Popover } from '@marigold/components';

const Body = () => <Popover>Body</Popover>;

export const Panel = () => (
  <Popover.Trigger>
    <Button>Open</Button>
    <Popover>Inline</Popover>
  </Popover.Trigger>
);

export const Other = () => <Popover>Other</Popover>;
`);
    expect(warnings.map(w => w.slice(0, w.indexOf(':')))).toEqual([
      'Popover (line 3)',
      'Popover (line 12)',
    ]);
  });

  test('ignores the compound parts and files without the import', () => {
    expect(
      run(`import { Popover } from '@marigold/components';
const A = () => <Popover.Content>Hi</Popover.Content>;
`)
    ).toEqual([]);
    expect(run('const A = () => <Popover>Hi</Popover>;')).toEqual([]);
  });
});
