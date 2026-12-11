/**
 * An app on a theme that declares no values, e.g. one maintained outside this
 * repo: the interfaces stay empty and every prop is a plain string.
 */
import type {
  ButtonProps,
  ButtonSizes,
  ButtonVariants,
  TableVariants,
} from '@marigold/components';
import { Button, Table } from '@marigold/components';
import type { Equal, Expect, Literals } from '../equal';

export type Checks = [
  Expect<Equal<keyof ButtonVariants, never>>,
  Expect<Equal<keyof ButtonSizes, never>>,
  Expect<Equal<keyof TableVariants, never>>,
  Expect<Equal<Literals<ButtonProps['variant']>, never>>,
];

// Any string typechecks, as it did before the props were typed.
export const literal = (
  <Button variant="brand" size="huge">
    Save
  </Button>
);
const fromVariable: string = 'primary';
export const variable = <Button variant={fromVariable}>Save</Button>;
export const table = <Table aria-label="t" variant="striped" size="cozy" />;
export const props: ButtonProps = { variant: 'anything', size: 'any' };
