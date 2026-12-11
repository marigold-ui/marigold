/**
 * An app on theme-rui that adds a variant of its own with `extendTheme`: the
 * theme's values and the app's merge, and every pattern that typechecks today
 * still does.
 */
import type { ReactNode } from 'react';
import type {
  ButtonGroupVariants,
  ButtonProps,
  ButtonSizes,
  ButtonVariants,
  MenuItemVariants,
  MenuVariants,
  StepperVariants,
  TableProps,
} from '@marigold/components';
import { Button, ButtonGroup, LinkButton, Menu } from '@marigold/components';
import '@marigold/theme-rui';
import type { Equal, Expect, Literals } from '../equal';

declare module '@marigold/components' {
  interface ButtonVariants {
    brand: true;
  }
}

export type Checks = [
  // theme-rui's values plus the app's
  Expect<
    Equal<
      keyof ButtonVariants,
      | 'primary'
      | 'secondary'
      | 'ghost'
      | 'destructive'
      | 'destructive-ghost'
      | 'link'
      | 'brand'
    >
  >,
  Expect<Equal<keyof ButtonSizes, 'default' | 'small' | 'large' | 'icon'>>,
  // and they reach the props, not only the interfaces
  Expect<Equal<Literals<ButtonProps['variant']>, keyof ButtonVariants>>,
  Expect<
    Equal<Literals<TableProps['size']>, 'compact' | 'default' | 'spacious'>
  >,
  // curated subsets
  Expect<
    Equal<
      keyof ButtonGroupVariants,
      'secondary' | 'ghost' | 'destructive-ghost'
    >
  >,
  Expect<Equal<keyof MenuVariants, 'default' | 'ghost'>>,
  Expect<
    Equal<
      keyof MenuItemVariants,
      'destructive' | 'default' | 'master' | 'admin'
    >
  >,
  // the theme defines no Stepper variants, so the interface stays empty
  Expect<Equal<keyof StepperVariants, never>>,
];

export const themed = <Button variant="primary">Save</Button>;
export const appAdded = <Button variant="brand">Save</Button>;
export const linkButton = (
  <LinkButton href="/" variant="brand" size="small">
    Home
  </LinkButton>
);
export const group = (
  <ButtonGroup variant="ghost">
    <Button>Save</Button>
  </ButtonGroup>
);
export const menu = (
  <Menu label="More" variant="ghost">
    <Menu.Item id="a" variant="destructive">
      Delete
    </Menu.Item>
  </Menu>
);

// Not declared anywhere: still typechecks on main (strict typing is v19).
export const unknownValue = <Button variant="danger">Save</Button>;

// A string variable
const fromVariable: string = 'primary';
export const variable = <Button variant={fromVariable}>Save</Button>;

// A conditional
export const conditional = (isDanger: boolean) => (
  <Button variant={isDanger ? 'destructive' : 'secondary'}>Save</Button>
);

// A wrapper that forwards the props
export const Wrapper = (props: ButtonProps) => <Button {...props} />;
export const PickedWrapper = ({
  variant,
  children,
}: Pick<ButtonProps, 'variant'> & { children: ReactNode }) => (
  <Button variant={variant}>{children}</Button>
);

// A generic wrapper
export const Generic = <V extends string>({ variant }: { variant: V }) => (
  <Button variant={variant}>Save</Button>
);
export const generic = <Generic variant="primary" />;
