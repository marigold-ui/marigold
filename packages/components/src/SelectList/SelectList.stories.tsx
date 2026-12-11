import { useState } from 'react';
import { expect, fn, screen, spyOn, userEvent, waitFor } from 'storybook/test';
import preview from '.storybook/preview';
import { Button } from '../Button/Button';
import { Description } from '../Description/Description';
import { Dialog } from '../Dialog/Dialog';
import { Form } from '../Form/Form';
import { Inline } from '../Inline/Inline';
import { ActionMenu } from '../Menu/ActionMenu';
import { Menu } from '../Menu/Menu';
import { Stack } from '../Stack/Stack';
import { TextValue } from '../TextValue/TextValue';
import {
  DISABLED_EDGE_BAND,
  DISABLED_INK_MIN,
  edgeContrast,
  expectInsetFocusRingContrast,
  flatten,
  inkContrast,
  insetFocusRing,
} from '../contrast.utils';
import { selectionMark } from '../control.utils';
import { Info } from '../icons/Info';
import { SelectList } from './SelectList';
import type { SelectListProps } from './SelectList';

// `select` controls render `undefined` as a normal option only when an
// explicit label is mapped to it — Storybook treats the literal `undefined`
// as "no value set". `(default)` is the user-facing label; `mapping` resolves
// it back to `undefined` so the component falls through to the theme's
// variant-based fallback.
const insetTokens = [
  'collapsed',
  'square-tight',
  'square-snug',
  'square-regular',
  'square-relaxed',
  'square-loose',
  'squish-tight',
  'squish-snug',
  'squish-regular',
  'squish-relaxed',
  'squish-loose',
  'stretch-tight',
  'stretch-snug',
  'stretch-regular',
  'stretch-relaxed',
  'stretch-loose',
];

const paddingTokens = [
  'padding-tight',
  'padding-snug',
  'padding-regular',
  'padding-relaxed',
  'padding-loose',
];

const paddingArgType = (
  tokens: string[],
  description: string,
  typeSummary: string
) => ({
  control: { type: 'select' as const },
  options: ['(default)', ...tokens],
  mapping: { '(default)': undefined },
  table: { type: { summary: typeSummary } },
  description,
});

const meta = preview.meta({
  title: 'Components/SelectList',
  component: SelectList,
  argTypes: {
    selectionMode: {
      control: { type: 'select' },
      options: ['single', 'multiple'],
      table: {
        type: { summary: 'select' },
        defaultValue: { summary: 'single' },
      },
      description: 'Selection mode of the SelectList.',
    },
    variant: {
      control: { type: 'select' },
      options: ['default', 'bordered'],
      table: {
        type: { summary: 'select' },
        defaultValue: { summary: 'default' },
      },
      description: 'Visual variant of the list.',
    },
    orientation: {
      control: { type: 'inline-radio' },
      options: ['vertical', 'horizontal'],
      table: {
        type: { summary: 'vertical | horizontal' },
        defaultValue: { summary: 'vertical' },
      },
      description: 'Direction options flow and arrow keys navigate.',
    },
    p: paddingArgType(
      insetTokens,
      'Uniform padding for every option. Falls back to the variant default when unset.',
      'InsetSpacingTokens'
    ),
    px: paddingArgType(
      paddingTokens,
      'Horizontal padding. Cannot be combined with `p`. Falls back to the variant default when unset.',
      'PaddingSpacingTokens'
    ),
    py: paddingArgType(
      paddingTokens,
      'Vertical padding. Cannot be combined with `p`. Falls back to the variant default when unset.',
      'PaddingSpacingTokens'
    ),
  },
  args: {
    selectionMode: 'single',
    variant: 'default',
    orientation: 'vertical',
  },
});

// Inline payment-method logos used by the Bordered story to show how a
// `SelectList.Option` can carry a richer leading visual next to the label.
const VisaLogo = () => (
  <svg
    aria-hidden
    width={36}
    height={24}
    viewBox="0 0 36 24"
    className="shrink-0"
  >
    <rect width="36" height="24" rx="3" fill="#1a1f71" />
    <text
      x="18"
      y="16"
      textAnchor="middle"
      fontSize="9"
      fontWeight="700"
      fill="#f7b600"
      fontFamily="sans-serif"
    >
      VISA
    </text>
  </svg>
);

const MastercardLogo = () => (
  <svg
    aria-hidden
    width={36}
    height={24}
    viewBox="0 0 36 24"
    className="shrink-0"
  >
    <rect width="36" height="24" rx="3" fill="#ffffff" stroke="#e5e7eb" />
    <circle cx="14" cy="12" r="6" fill="#eb001b" />
    <circle cx="22" cy="12" r="6" fill="#f79e1b" fillOpacity="0.85" />
  </svg>
);

const PayPalLogo = () => (
  <svg
    aria-hidden
    width={36}
    height={24}
    viewBox="0 0 36 24"
    className="shrink-0"
  >
    <rect width="36" height="24" rx="3" fill="#003087" />
    <text
      x="18"
      y="16"
      textAnchor="middle"
      fontSize="7.5"
      fontWeight="700"
      fill="#009cde"
      fontFamily="sans-serif"
    >
      PayPal
    </text>
  </svg>
);

const BankLogo = () => (
  <svg
    aria-hidden
    width={36}
    height={24}
    viewBox="0 0 36 24"
    className="shrink-0"
  >
    <rect width="36" height="24" rx="3" fill="#0f172a" />
    <path
      d="M7 10h22L18 5zM8 15h20M11 10.5v4.5M15 10.5v4.5M21 10.5v4.5M25 10.5v4.5M7 17.5h22"
      stroke="#ffffff"
      strokeWidth="1"
      fill="none"
      strokeLinecap="round"
    />
  </svg>
);

export const Basic = meta.story({
  tags: ['component-test'],
  args: {
    onChange: fn(),
  },
  render: args => (
    <SelectList
      {...args}
      label="Payment method"
      description="Choose how you'd like to pay."
      defaultSelectedKeys={['credit-card']}
    >
      <SelectList.Option id="credit-card" textValue="Credit card">
        <TextValue>Credit card</TextValue>
        <Description>Visa, Mastercard, and Amex accepted.</Description>
      </SelectList.Option>
      <SelectList.Option id="paypal" textValue="PayPal">
        <TextValue>PayPal</TextValue>
        <Description>
          You&rsquo;ll be redirected to your PayPal account.
        </Description>
      </SelectList.Option>
      <SelectList.Option id="bank-transfer" textValue="Bank transfer">
        <TextValue>Bank transfer</TextValue>
        <Description>
          Transfers take 2&ndash;3 business days to clear.
        </Description>
      </SelectList.Option>
    </SelectList>
  ),
});

Basic.test(
  'selects a single option and notifies onChange',
  {
    parameters: { chromatic: { disableSnapshot: true } },
  },
  async ({ args, canvas, step }) => {
    const creditRow = await canvas.findByRole('row', { name: /credit card/i });
    const paypalRow = canvas.getByRole('row', { name: /paypal/i });

    await step('default selection comes from defaultSelectedKeys', () => {
      expect(creditRow).toHaveAttribute('aria-selected', 'true');
      expect(paypalRow).toHaveAttribute('aria-selected', 'false');
    });

    await step(
      'clicking another row replaces the selection and notifies onChange',
      async () => {
        await userEvent.click(paypalRow);

        expect(paypalRow).toHaveAttribute('aria-selected', 'true');
        expect(creditRow).toHaveAttribute('aria-selected', 'false');
        expect(args.onChange).toHaveBeenLastCalledWith('paypal');
      }
    );

    await step(
      'clicking the selected row keeps it selected (radio semantics)',
      async () => {
        (args.onChange as ReturnType<typeof fn>).mockClear();
        await userEvent.click(paypalRow);

        expect(paypalRow).toHaveAttribute('aria-selected', 'true');
        expect(args.onChange).not.toHaveBeenCalled();
      }
    );
  }
);

Basic.test(
  'Keyboard focus draws an inset ring that clears 3:1 at rest, selected and hovered',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, step, userEvent }) => {
    const credit = await canvas.findByRole('row', { name: /credit card/i });
    const paypal = canvas.getByRole('row', { name: /paypal/i });

    await step('at rest', async () => {
      credit.focus();

      await userEvent.keyboard('{ArrowDown}');

      await expect(paypal).toHaveFocus();
      await waitFor(() => expectInsetFocusRingContrast(paypal));
    });

    await step('selected', async () => {
      await userEvent.keyboard('{ArrowUp}');

      await expect(credit).toHaveAttribute('aria-selected', 'true');
      await waitFor(() => expectInsetFocusRingContrast(credit));
    });

    await step('hovered', async () => {
      await userEvent.hover(paypal);

      await userEvent.keyboard('{ArrowDown}');

      await expect(paypal).toHaveAttribute('data-hovered', 'true');
      await waitFor(() => expectInsetFocusRingContrast(paypal));
    });
  }
);

export const WithMultiSelection = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    selectionMode: 'multiple',
    onChange: fn(),
  },
  render: args => (
    <SelectList
      {...args}
      label="Shipping add-ons"
      description="Bundle extras with your order."
    >
      <SelectList.Option id="insurance" textValue="Parcel insurance">
        <TextValue>Parcel insurance</TextValue>
        <Description>Covers loss or damage up to $500.</Description>
      </SelectList.Option>
      <SelectList.Option id="signature" textValue="Signature on delivery">
        <TextValue>Signature on delivery</TextValue>
        <Description>Require a signature when handed over.</Description>
      </SelectList.Option>
      <SelectList.Option id="gift-wrap" textValue="Gift wrap">
        <TextValue>Gift wrap</TextValue>
        <Description>Premium paper and a handwritten note.</Description>
      </SelectList.Option>
      <SelectList.Option id="notify" textValue="SMS notifications">
        <TextValue>SMS notifications</TextValue>
        <Description>Get live updates as your parcel moves.</Description>
      </SelectList.Option>
    </SelectList>
  ),
});

WithMultiSelection.test(
  'toggles multiple options independently',
  {
    parameters: { chromatic: { disableSnapshot: false } },
  },
  async ({ args, canvas, step }) => {
    const insuranceRow = await canvas.findByRole('row', {
      name: /parcel insurance/i,
    });
    const giftWrapRow = canvas.getByRole('row', { name: /gift wrap/i });
    const notify = canvas.getByRole('row', { name: /sms notifications/i });

    await step('clicking selects multiple rows independently', async () => {
      await userEvent.click(insuranceRow);
      await userEvent.click(giftWrapRow);
      await userEvent.click(notify);

      expect(insuranceRow).toHaveAttribute('aria-selected', 'true');
      expect(giftWrapRow).toHaveAttribute('aria-selected', 'true');
      expect(notify).toHaveAttribute('aria-selected', 'true');
      expect(args.onChange).toHaveBeenLastCalledWith(
        expect.arrayContaining(['insurance', 'gift-wrap', 'notify'])
      );
    });

    await step('clicking again removes a row from the selection', async () => {
      await userEvent.click(insuranceRow);

      expect(insuranceRow).toHaveAttribute('aria-selected', 'false');
      expect(giftWrapRow).toHaveAttribute('aria-selected', 'true');
      expect(notify).toHaveAttribute('aria-selected', 'true');
      expect(args.onChange).toHaveBeenLastCalledWith(['gift-wrap', 'notify']);
    });
  }
);

const SHIPPING_ADD_ONS = [
  {
    id: 'insurance',
    name: 'Parcel insurance',
    detail: 'Covers loss or damage up to $500.',
  },
  {
    id: 'signature',
    name: 'Signature on delivery',
    detail: 'Require a signature when handed over.',
  },
  {
    id: 'gift-wrap',
    name: 'Gift wrap',
    detail: 'Premium paper and a handwritten note.',
  },
];

const renderAddOns = (args: SelectListProps<'multiple'>) => (
  <SelectList {...args} label="Shipping add-ons">
    {SHIPPING_ADD_ONS.map(addOn => (
      <SelectList.Option key={addOn.id} id={addOn.id} textValue={addOn.name}>
        <TextValue>{addOn.name}</TextValue>
        <Description>{addOn.detail}</Description>
      </SelectList.Option>
    ))}
  </SelectList>
);

export const WithSelectAll = meta.story({
  tags: ['component-test'],
  args: {
    selectionMode: 'multiple',
    allowSelectAll: true,
    onChange: fn(),
  },
  render: renderAddOns,
});

WithSelectAll.test(
  'selects every option by key, reads mixed while partial, and clears',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { onChange: fn() },
  },
  async ({ args, canvas, userEvent, step }) => {
    const selectAll = canvas.getByRole('checkbox', { name: 'Select all' });

    await step('it selects every option', async () => {
      await userEvent.click(selectAll);

      for (const row of canvas.getAllByRole('row')) {
        expect(row).toHaveAttribute('aria-selected', 'true');
      }
      expect(args.onChange).toHaveBeenLastCalledWith([
        'insurance',
        'signature',
        'gift-wrap',
      ]);
    });

    await step('it clears the selection', async () => {
      await userEvent.click(selectAll);

      expect(args.onChange).toHaveBeenLastCalledWith([]);
      expect(selectAll).not.toBeChecked();
    });

    await step('a partial selection reads as mixed', async () => {
      await userEvent.click(canvas.getByRole('row', { name: /gift wrap/i }));

      expect(selectAll).toBePartiallyChecked();
    });
  }
);

interface AlignmentCanvas {
  getByRole: (role: string, options?: { name?: string }) => HTMLElement;
  getAllByRole: (role: string) => HTMLElement[];
}

const expectSelectAllOnIndicatorColumn = (canvas: AlignmentCanvas) => {
  const x = (element: Element) => Math.round(element.getBoundingClientRect().x);
  const selectAll = canvas.getByRole('checkbox', { name: 'Select all' });
  const [firstRow] = canvas.getAllByRole('row');
  const indicator = firstRow.querySelector('input[type="checkbox"]')!;

  expect(x(selectAll)).toBe(x(indicator));
};

WithSelectAll.test(
  'puts the header checkbox on the option indicator column',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas }) => {
    expectSelectAllOnIndicatorColumn(canvas);
  }
);

WithSelectAll.test(
  'puts the header checkbox on the option indicator column when bordered',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { variant: 'bordered' },
  },
  async ({ canvas }) => {
    expectSelectAllOnIndicatorColumn(canvas);
  }
);

const modKey = /^Mac/i.test(navigator.platform) ? 'Meta' : 'Control';

WithSelectAll.test(
  'Mod+A reports the same keys the select-all does',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { onChange: fn() },
  },
  async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('row', { name: /gift wrap/i }));
    await userEvent.keyboard(`{${modKey}>}a{/${modKey}}`);

    expect(args.onChange).toHaveBeenLastCalledWith([
      'insurance',
      'signature',
      'gift-wrap',
    ]);
  }
);

const paymentMethods = [
  {
    id: 'credit-card',
    name: 'Credit card',
    description: 'Visa, Mastercard, and Amex accepted.',
  },
  {
    id: 'paypal',
    name: 'PayPal',
    description: "We'll redirect you to complete payment.",
  },
  {
    id: 'sepa',
    name: 'SEPA direct debit',
    description: 'Pay directly from your European bank account.',
  },
  {
    id: 'klarna',
    name: 'Klarna',
    description: 'Pay later or split in 3 interest-free installments.',
  },
];

export const WithIconAction = meta.story({
  tags: ['component-test'],
  args: {
    selectionMode: 'multiple',
  },
  render: args => (
    <SelectList
      {...args}
      label="Accepted payment methods"
      description="Customers see these on checkout. Tap the info icon for help."
      items={paymentMethods}
    >
      {(item: { id: string; name: string; description: string }) => (
        <SelectList.Option textValue={item.name}>
          <TextValue>{item.name}</TextValue>
          <Description>{item.description}</Description>
          {/* No `variant` needed: SelectList.Option cascades `ghost`. */}
          <Button
            size="icon"
            aria-label={`Learn more about ${item.name}`}
            onPress={() => alert(`Info about ${item.name}`)}
          >
            <Info size={20} />
          </Button>
        </SelectList.Option>
      )}
    </SelectList>
  ),
});

WithIconAction.test(
  'fires the row action without toggling selection',
  {
    parameters: { chromatic: { disableSnapshot: true } },
  },
  async ({ canvas, step }) => {
    const button = await canvas.findByRole('button', {
      name: 'Learn more about Credit card',
    });
    const row = button.closest('[role="row"]')!;
    const alertSpy = spyOn(window, 'alert').mockImplementation(() => {});

    await step('clicking the icon button fires its action', async () => {
      await userEvent.click(button);

      expect(alertSpy).toHaveBeenCalledWith('Info about Credit card');
    });

    await step('clicking the icon button does not toggle the row', () => {
      expect(row).toHaveAttribute('aria-selected', 'false');
    });

    alertSpy.mockRestore();
  }
);

const savedPayments = [
  {
    id: 'visa-4242',
    name: 'Visa ending in 4242',
    description: 'Expires 08/2027 · Default card',
  },
  {
    id: 'mc-1881',
    name: 'Mastercard ending in 1881',
    description: 'Expires 03/2026',
  },
  {
    id: 'paypal',
    name: 'PayPal',
    description: 'alex@example.com',
  },
  {
    id: 'sepa',
    name: 'SEPA direct debit',
    description: 'DE12 •••• •••• 4455',
  },
];

export const WithActionMenu = meta.story({
  tags: ['component-test'],
  args: {
    selectionMode: 'multiple',
  },
  render: args => (
    <SelectList
      {...args}
      label="Saved payment methods"
      description="Manage cards and accounts on file."
      items={savedPayments}
    >
      {(item: { id: string; name: string; description: string }) => (
        <SelectList.Option textValue={item.name}>
          <TextValue>{item.name}</TextValue>
          <Description>{item.description}</Description>
          <ActionMenu variant="ghost" aria-label={`Manage ${item.name}`}>
            <Menu.Item onAction={() => alert(`Edit ${item.name}`)}>
              Edit
            </Menu.Item>
            <Menu.Item onAction={() => alert(`Set default: ${item.name}`)}>
              Make default
            </Menu.Item>
            <Menu.Item onAction={() => alert(`Remove ${item.name}`)}>
              Remove
            </Menu.Item>
          </ActionMenu>
        </SelectList.Option>
      )}
    </SelectList>
  ),
});

WithActionMenu.test(
  'opens the row menu without toggling selection',
  {
    parameters: { chromatic: { disableSnapshot: true } },
  },
  async ({ canvas, step }) => {
    const trigger = await canvas.findByRole('button', {
      name: 'Manage Visa ending in 4242',
    });
    const row = trigger.closest('[role="row"]')!;

    await step('the menu trigger is collapsed by default', () => {
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(row).toHaveAttribute('aria-selected', 'false');
    });

    await step('clicking the trigger expands the menu', async () => {
      await userEvent.click(trigger);

      await waitFor(() =>
        expect(trigger).toHaveAttribute('aria-expanded', 'true')
      );
    });

    await step('opening the menu does not toggle the row', () => {
      expect(row).toHaveAttribute('aria-selected', 'false');
    });
  }
);

export const Horizontal = meta.story({
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    orientation: 'horizontal',
  },
  render: args => (
    <SelectList
      {...args}
      label="Shipping speed"
      description="Faster options include tracking."
      defaultSelectedKeys={['standard']}
    >
      <SelectList.Option id="standard" textValue="Standard">
        <TextValue>Standard</TextValue>
        <Description>3–5 business days</Description>
      </SelectList.Option>
      <SelectList.Option id="express" textValue="Express">
        <TextValue>Express</TextValue>
        <Description>1–2 business days</Description>
      </SelectList.Option>
      <SelectList.Option id="overnight" textValue="Overnight">
        <TextValue>Overnight</TextValue>
        <Description>Next business day</Description>
      </SelectList.Option>
      <SelectList.Option id="pickup" textValue="Pickup">
        <TextValue>Pickup</TextValue>
        <Description>Ready in 2 hours</Description>
      </SelectList.Option>
    </SelectList>
  ),
});

export const HorizontalResponsive = meta.story({
  tags: ['component-test'],
  args: {
    orientation: 'horizontal',
  },
  render: args => (
    <Stack space={6}>
      <div data-testid="wide-container" className="max-w-175">
        <SelectList
          {...args}
          label="Shipping speed (wide container)"
          description="700px parent items stay side by side."
          defaultSelectedKeys={['standard']}
        >
          <SelectList.Option id="standard" textValue="Standard">
            <TextValue>Standard</TextValue>
            <Description>3–5 business days</Description>
          </SelectList.Option>
          <SelectList.Option id="express" textValue="Express">
            <TextValue>Express</TextValue>
            <Description>1–2 business days</Description>
          </SelectList.Option>
          <SelectList.Option id="overnight" textValue="Overnight">
            <TextValue>Overnight</TextValue>
            <Description>Next business day</Description>
          </SelectList.Option>
        </SelectList>
      </div>
      <div data-testid="medium-container" className="max-w-125">
        <SelectList
          {...args}
          label="Shipping speed (medium container)"
          description="500px parent narrower than the 640px breakpoint, so items stack vertically."
          defaultSelectedKeys={['standard-medium']}
        >
          <SelectList.Option id="standard-medium" textValue="Standard">
            <TextValue>Standard</TextValue>
            <Description>3–5 business days</Description>
          </SelectList.Option>
          <SelectList.Option id="express-medium" textValue="Express">
            <TextValue>Express</TextValue>
            <Description>1–2 business days</Description>
          </SelectList.Option>
          <SelectList.Option id="overnight-medium" textValue="Overnight">
            <TextValue>Overnight</TextValue>
            <Description>Next business day</Description>
          </SelectList.Option>
        </SelectList>
      </div>
      <div data-testid="narrow-container" className="w-[320px]">
        <SelectList
          {...args}
          label="Shipping speed (narrow container)"
          description="320px parent items stack vertically."
          defaultSelectedKeys={['standard-narrow']}
        >
          <SelectList.Option id="standard-narrow" textValue="Standard">
            <TextValue>Standard</TextValue>
            <Description>3–5 business days</Description>
          </SelectList.Option>
          <SelectList.Option id="express-narrow" textValue="Express">
            <TextValue>Express</TextValue>
            <Description>1–2 business days</Description>
          </SelectList.Option>
          <SelectList.Option id="overnight-narrow" textValue="Overnight">
            <TextValue>Overnight</TextValue>
            <Description>Next business day</Description>
          </SelectList.Option>
        </SelectList>
      </div>
    </Stack>
  ),
});

HorizontalResponsive.test(
  'flips horizontal options to a vertical stack in a narrow container',
  {
    parameters: { chromatic: { disableSnapshot: true } },
  },
  async ({ canvas, step }) => {
    const wide = canvas.getByTestId('wide-container');
    const medium = canvas.getByTestId('medium-container');
    const narrow = canvas.getByTestId('narrow-container');
    const wideList = wide.querySelector('[role="grid"]') as HTMLElement;
    const mediumList = medium.querySelector('[role="grid"]') as HTMLElement;
    const narrowList = narrow.querySelector('[role="grid"]') as HTMLElement;

    await step('wide container keeps items in a row', () => {
      expect(getComputedStyle(wideList).flexDirection).toBe('row');
    });

    await step('narrow container flips items into a column', () => {
      expect(getComputedStyle(narrowList).flexDirection).toBe('column');
    });

    await step(
      'medium container (500px) flips to a vertical stack (below 640px breakpoint)',
      () => {
        expect(getComputedStyle(mediumList).flexDirection).toBe('column');
        const containerWidth = medium.getBoundingClientRect().width;
        const listWidth = mediumList.getBoundingClientRect().width;
        expect(listWidth).toBeLessThanOrEqual(containerWidth);
      }
    );
  }
);

const borderedMethods = [
  {
    id: 'visa',
    label: 'Visa ending in 4242',
    description: 'Expires 08/2027 · Default card',
    Logo: VisaLogo,
  },
  {
    id: 'mastercard',
    label: 'Mastercard ending in 1881',
    description: 'Expires 03/2026',
    Logo: MastercardLogo,
  },
  {
    id: 'paypal',
    label: 'PayPal',
    description: 'alex@example.com',
    Logo: PayPalLogo,
  },
  {
    id: 'sepa',
    label: 'SEPA bank transfer',
    description: 'Takes 2–3 business days to clear',
    Logo: BankLogo,
  },
];

export const Bordered = meta.story({
  tags: ['component-test'],
  args: {
    variant: 'bordered',
  },
  render: args => (
    <SelectList
      {...args}
      label="Select a payment method"
      description="Each option is its own committed choice."
      defaultSelectedKeys={['visa']}
    >
      {borderedMethods.map(({ id, label, description, Logo }) => (
        <SelectList.Option key={id} id={id} textValue={label}>
          <div className="col-start-2 row-span-2">
            <Inline space={3} alignY="top" noWrap>
              <Logo />
              <Stack>
                <TextValue>{label}</TextValue>
                <Description>{description}</Description>
              </Stack>
            </Inline>
          </div>
        </SelectList.Option>
      ))}
    </SelectList>
  ),
});

Bordered.test(
  'Keyboard focus clears 3:1, and a selected row keeps its selected ring',
  { parameters: { chromatic: { disableSnapshot: false } } },
  async ({ canvas, step, userEvent }) => {
    const visa = await canvas.findByRole('row', { name: /visa/i });
    const mastercard = canvas.getByRole('row', { name: /mastercard/i });

    await step('at rest', async () => {
      visa.focus();

      await userEvent.keyboard('{ArrowDown}');

      await expect(mastercard).toHaveFocus();
      await waitFor(() => expectInsetFocusRingContrast(mastercard));
    });

    await step('selected keeps the selected border color', async () => {
      await userEvent.keyboard('{ArrowUp}');

      await expect(visa).toHaveAttribute('aria-selected', 'true');
      await waitFor(() => expectInsetFocusRingContrast(visa));
      // Through `flatten`: the custom property keeps its source text, the
      // shadow is normalized, so a string compare would never match.
      const border =
        getComputedStyle(visa).getPropertyValue('--ui-border-color');
      await expect(flatten([insetFocusRing(visa).color!])).toEqual(
        flatten([border])
      );
    });
  }
);

export const BorderedWithSelectAll = meta.story({
  args: {
    variant: 'bordered',
    selectionMode: 'multiple',
    allowSelectAll: true,
  },
  render: renderAddOns,
});

export const WithCustomPadding = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    p: 'square-loose',
  },
  render: args => (
    <SelectList
      {...args}
      label="Shipping speed"
      description="Padding follows the `p` / `px` / `py` props (Inset-style)."
      defaultSelectedKeys={['standard']}
    >
      <SelectList.Option id="standard" textValue="Standard">
        <TextValue>Standard</TextValue>
        <Description>3–5 business days</Description>
      </SelectList.Option>
      <SelectList.Option id="express" textValue="Express">
        <TextValue>Express</TextValue>
        <Description>1–2 business days</Description>
      </SelectList.Option>
      <SelectList.Option id="overnight" textValue="Overnight">
        <TextValue>Overnight</TextValue>
        <Description>Next business day</Description>
      </SelectList.Option>
    </SelectList>
  ),
});

WithCustomPadding.test(
  'applies the inset padding tokens to each option',
  {
    parameters: { chromatic: { disableSnapshot: true } },
  },
  async ({ canvas }) => {
    const standardRow = await canvas.findByRole('row', { name: /standard/i });
    expect(standardRow).toHaveClass(
      'px-(--selectlist-item-px)',
      'py-(--selectlist-item-py)'
    );
    const list = standardRow.closest('[role="grid"]') as HTMLElement;
    const paddingHost = list.parentElement as HTMLElement;
    expect(paddingHost.style.getPropertyValue('--selectlist-item-px')).toBe(
      'var(--spacing-square-loose-x)'
    );
    expect(paddingHost.style.getPropertyValue('--selectlist-item-py')).toBe(
      'var(--spacing-square-loose-y)'
    );
  }
);

WithCustomPadding.test(
  'resolves the axis-less `collapsed` token to zero padding',
  {
    parameters: { chromatic: { disableSnapshot: true } },
    args: { p: 'collapsed' },
  },
  async ({ canvas }) => {
    const standardRow = await canvas.findByRole('row', { name: /standard/i });
    const list = standardRow.closest('[role="grid"]') as HTMLElement;
    const paddingHost = list.parentElement as HTMLElement;

    // No `-x` / `-y` suffix: a theme only declares `--spacing-collapsed`.
    expect(paddingHost.style.getPropertyValue('--selectlist-item-px')).toBe(
      'var(--spacing-collapsed)'
    );
    expect(paddingHost.style.getPropertyValue('--selectlist-item-py')).toBe(
      'var(--spacing-collapsed)'
    );

    // Resolution, not fallback: a failed substitution would compute to the
    // guaranteed-invalid value, which reads back as ''.
    const listStyles = getComputedStyle(list);
    expect(listStyles.getPropertyValue('--selectlist-item-px')).not.toBe('');
    expect(listStyles.getPropertyValue('--selectlist-item-py')).not.toBe('');
  }
);

export const EmptyState = meta.story({
  args: {
    items: [],
  },
  render: args => (
    <SelectList
      {...args}
      label="Saved payment methods"
      description="Pick one from your wallet or add a new method."
      emptyState={
        <div className="text-secondary p-6 text-center text-sm">
          No saved payment methods yet.
        </div>
      }
    >
      {(item: { id: string; name: string; description: string }) => (
        <SelectList.Option textValue={item.name}>
          <TextValue>{item.name}</TextValue>
          <Description>{item.description}</Description>
        </SelectList.Option>
      )}
    </SelectList>
  ),
});

export const Disabled = meta.story({
  tags: ['component-test'],
  args: {
    disabled: true,
    onChange: fn(),
  },
  render: args => (
    <SelectList
      {...args}
      label="Shipping speed"
      description="Shipping speeds are locked while your address is being verified."
      defaultSelectedKeys={['standard']}
    >
      <SelectList.Option id="standard" textValue="Standard">
        <TextValue>Standard</TextValue>
        <Description>3–5 business days</Description>
      </SelectList.Option>
      <SelectList.Option id="express" textValue="Express">
        <TextValue>Express</TextValue>
        <Description>1–2 business days</Description>
      </SelectList.Option>
      <SelectList.Option id="overnight" textValue="Overnight">
        <TextValue>Overnight</TextValue>
        <Description>Next business day</Description>
      </SelectList.Option>
    </SelectList>
  ),
});

Disabled.test(
  'ignores clicks while disabled',
  {
    parameters: { chromatic: { disableSnapshot: true } },
  },
  async ({ args, canvas }) => {
    const expressRow = await canvas.findByRole('row', { name: /express/i });

    await userEvent.click(expressRow);

    expect(args.onChange).not.toHaveBeenCalled();
  }
);

// The mark used to dim only when the row was disabled *and* selected, so an
// unselected row kept an edge that read as live.
Disabled.test(
  'dims the selection mark whether or not the row is selected',
  {
    parameters: { chromatic: { disableSnapshot: true } },
  },
  async ({ canvas }) => {
    const selected = await canvas.findByRole('row', { name: /standard/i });
    const unselected = canvas.getByRole('row', { name: /express/i });

    // A disabled row drops `aria-selected`, so `data-selected` is what still
    // says which one carries the selection.
    expect(selected).toHaveAttribute('data-selected', 'true');
    expect(unselected).not.toHaveAttribute('data-selected');

    // Measured per row, not compared as colours: the rows sit on different
    // grounds, so matching border strings would pass on the bug.
    const [floor, ceiling] = DISABLED_EDGE_BAND;
    for (const [label, row] of [
      ['unselected', unselected],
      ['selected', selected],
    ] as const) {
      const ratio = edgeContrast(selectionMark(row));

      expect(
        ratio,
        `disabled ${label} mark edge is ${ratio.toFixed(2)}:1, wanted a dimmed ${floor}-${ceiling}:1`
      ).toBeGreaterThan(floor);
      expect(ratio, label).toBeLessThan(ceiling);
    }

    // The dot is `bg-current`. Left as `selected-bold-foreground` it lands on
    // `disabled-surface` at 1.06:1.
    const ink = inkContrast(selectionMark(selected));

    expect(
      ink,
      `disabled selected dot is ${ink.toFixed(2)}:1 against its own fill`
    ).toBeGreaterThan(DISABLED_INK_MIN);
  }
);

export const WithError = meta.story({
  render: args => (
    <SelectList
      {...args}
      label="Payment method"
      error
      errorMessage="Please choose a payment method to continue."
    >
      <SelectList.Option id="credit-card" textValue="Credit card">
        <TextValue>Credit card</TextValue>
        <Description>Visa, Mastercard, and Amex accepted.</Description>
      </SelectList.Option>
      <SelectList.Option id="paypal" textValue="PayPal">
        <TextValue>PayPal</TextValue>
        <Description>
          You&rsquo;ll be redirected to your PayPal account.
        </Description>
      </SelectList.Option>
      <SelectList.Option id="bank-transfer" textValue="Bank transfer">
        <TextValue>Bank transfer</TextValue>
        <Description>
          Transfers take 2&ndash;3 business days to clear.
        </Description>
      </SelectList.Option>
    </SelectList>
  ),
});

// A `<Dialog>` publishes its own description slot, which the list's error
// message used to read, crashing with `Invalid slot "errorMessage"`.
export const WithErrorInDialog = meta.story({
  tags: ['component-test'],
  parameters: { surface: false, chromatic: { disableSnapshot: true } },
  // The dialog's portal target, as in the `Dialog` stories.
  decorators: [
    Story => (
      <div id="storybook-root">
        <Story />
      </div>
    ),
  ],
  render: args => (
    <Dialog.Trigger>
      <Button>Choose member</Button>
      <Dialog closeButton>
        <Dialog.Title>Personalisation</Dialog.Title>
        <Dialog.Content>
          <SelectList
            {...args}
            label="Member"
            variant="bordered"
            error
            errorMessage="Please choose a member."
          >
            <SelectList.Option id="anna">Anna</SelectList.Option>
            <SelectList.Option id="ben">Ben</SelectList.Option>
          </SelectList>
        </Dialog.Content>
      </Dialog>
    </Dialog.Trigger>
  ),
});

WithErrorInDialog.test(
  'shows the error message inside the dialog',
  async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Choose member' })
    );

    // The dialog renders in a portal, outside the story's canvas.
    await expect(
      await screen.findByText('Please choose a member.')
    ).toBeInTheDocument();
  }
);

export const WithForm = meta.story({
  tags: ['component-test'],
  parameters: { chromatic: { disableSnapshot: true } },
  args: {
    selectionMode: 'multiple',
    allowSelectAll: true,
  },
  render: args => (
    <Form
      onSubmit={e => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const submitted = formData.getAll('addons').join(',');
        (e.currentTarget.querySelector(
          '[data-testid=submitted]'
        ) as HTMLElement)!.textContent = `submitted: ${submitted}`;
      }}
    >
      <Stack space={4} alignX="left">
        <SelectList
          {...args}
          label="Shipping add-ons"
          description="Bundle extras with your order."
          name="addons"
        >
          <SelectList.Option id="insurance" textValue="Parcel insurance">
            <TextValue>Parcel insurance</TextValue>
            <Description>Covers loss or damage up to $500.</Description>
          </SelectList.Option>
          <SelectList.Option id="signature" textValue="Signature on delivery">
            <TextValue>Signature on delivery</TextValue>
            <Description>Require a signature when handed over.</Description>
          </SelectList.Option>
          <SelectList.Option id="gift-wrap" textValue="Gift wrap">
            <TextValue>Gift wrap</TextValue>
            <Description>Premium paper and a handwritten note.</Description>
          </SelectList.Option>
        </SelectList>
        <Button type="submit" variant="primary">
          Submit
        </Button>
        <pre data-testid="submitted">submitted:</pre>
      </Stack>
    </Form>
  ),
});

WithForm.test(
  'submits every option after a select-all',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole('checkbox', { name: 'Select all' })
    );
    await userEvent.click(canvas.getByRole('button', { name: /submit/i }));

    await waitFor(() => {
      expect(canvas.getByTestId('submitted')).toHaveTextContent(
        'submitted: insurance,signature,gift-wrap'
      );
    });
  }
);

WithForm.test(
  'submits the selected values as form data',
  async ({ canvas }) => {
    await userEvent.click(
      await canvas.findByRole('row', { name: /parcel insurance/i })
    );
    await userEvent.click(canvas.getByRole('row', { name: /gift wrap/i }));
    await userEvent.click(canvas.getByRole('button', { name: /submit/i }));
    await waitFor(() => {
      expect(canvas.getByTestId('submitted')).toHaveTextContent(
        'submitted: insurance,gift-wrap'
      );
    });
  }
);

// Rendered skeletons: decorative, so hidden, and sized through `--width`.
const skeletonsIn = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>('[aria-hidden="true"]')).filter(
    el => el.style.getPropertyValue('--width') !== ''
  );

const ticketTypes = [
  { id: 'standard', name: 'Standard', description: 'Seat in any block' },
  { id: 'reduced', name: 'Reduced', description: 'Students and seniors' },
  { id: 'vip', name: 'VIP', description: 'Front rows with lounge access' },
];

/**
 * The first load: `skeletonOptionCount` fills an empty, loading list with
 * skeleton options until the options arrive. The button switches between the
 * two, so you can compare them: after the first load the skeleton options take
 * the real options' height and description line.
 */
const SkeletonOptionsList = (args: SelectListProps<'multiple'>) => {
  const [loading, setLoading] = useState(true);

  return (
    <Stack space={4}>
      <SelectList
        {...args}
        label="Ticket type"
        loading={loading}
        items={loading ? [] : ticketTypes}
        skeletonOptionCount={ticketTypes.length}
        emptyState={<div className="p-6 text-sm">No ticket types.</div>}
      >
        {(item: (typeof ticketTypes)[number]) => (
          <SelectList.Option textValue={item.name}>
            <TextValue>{item.name}</TextValue>
            <Description>{item.description}</Description>
          </SelectList.Option>
        )}
      </SelectList>
      <Button onPress={() => setLoading(!loading)}>
        {loading ? 'Show options' : 'Show skeleton'}
      </Button>
    </Stack>
  );
};

export const SkeletonOptions = meta.story({
  tags: ['component-test'],
  args: { selectionMode: 'multiple', allowSelectAll: true },
  render: args => (
    <SkeletonOptionsList {...(args as SelectListProps<'multiple'>)} />
  ),
});

SkeletonOptions.test(
  'Renders skeleton options instead of the empty state',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, canvasElement }) => {
    // The bars are hidden, so the loading message names each placeholder.
    const rows = canvas.getAllByRole('row', { name: 'Loading...' });

    await expect(rows).toHaveLength(3);
    // One bar each: there were no real options to copy a description from.
    await expect(skeletonsIn(canvasElement)).toHaveLength(3);
    for (const row of rows) {
      await expect(row).toHaveAttribute('aria-disabled', 'true');
    }
    await expect(
      canvas.queryByText('No ticket types.')
    ).not.toBeInTheDocument();
    await expect(
      canvasElement.querySelector('[aria-busy="true"]')
    ).toContainElement(canvas.getByRole('grid'));
  }
);

SkeletonOptions.test(
  'Keeps the skeleton options out of selection',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, step, userEvent }) => {
    const [selectAll] = canvas.getAllByRole('checkbox');

    await step('Select all is disabled', async () => {
      await expect(selectAll).toBeDisabled();
    });

    await step('Clicking a skeleton option selects nothing', async () => {
      await userEvent.click(canvas.getAllByRole('row')[0]);

      for (const row of canvas.getAllByRole('row')) {
        await expect(row).not.toHaveAttribute('aria-selected', 'true');
      }
    });

    await step('Select all by keyboard selects nothing', async () => {
      // Disabled options take no focus, so the grid itself receives it.
      await userEvent.tab();
      await expect(canvas.getByRole('grid')).toHaveFocus();
      // React Aria reads Cmd on macOS and Ctrl elsewhere.
      const mod = /Mac/.test(navigator.platform) ? 'Meta' : 'Control';
      await userEvent.keyboard(`{${mod}>}a{/${mod}}`);

      for (const row of canvas.getAllByRole('row')) {
        await expect(row).not.toHaveAttribute('aria-selected', 'true');
      }
    });
  }
);

SkeletonOptions.test(
  'Replaces the skeletons with the options, nothing selected',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show options' }));

    await expect(skeletonsIn(canvasElement)).toHaveLength(0);
    await expect(canvas.getAllByRole('row')).toHaveLength(3);
    await expect(canvas.getAllByRole('checkbox')[0]).toBeEnabled();
    await expect(canvas.getByRole('grid').closest('[aria-busy]')).toBeNull();
    for (const row of canvas.getAllByRole('row')) {
      await expect(row).not.toHaveAttribute('aria-selected', 'true');
    }
  }
);

SkeletonOptions.test(
  'Copies the real options on the next load',
  { parameters: { chromatic: { disableSnapshot: true } } },
  async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show options' }));
    const heights = canvas
      .getAllByRole('row')
      .map(row => row.getBoundingClientRect().height);

    await userEvent.click(
      canvas.getByRole('button', { name: 'Show skeleton' })
    );

    // A label and a description bar per option.
    await expect(skeletonsIn(canvasElement)).toHaveLength(6);
    const average = heights.reduce((sum, h) => sum + h, 0) / heights.length;
    for (const row of canvas.getAllByRole('row')) {
      await expect(row.getBoundingClientRect().height).toBeCloseTo(average, 0);
    }
  }
);
