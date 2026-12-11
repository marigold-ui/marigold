import type { ReactNode, Ref } from 'react';
import type RAC from 'react-aria-components';
import { SwitchButton, SwitchField } from 'react-aria-components/Switch';
import { WidthProp, cn, createWidthVar, useClassNames } from '@marigold/system';
import { BooleanField } from '../FieldBase/BooleanField';
import { LabelAddon } from '../utils/LabelAddon';
import { useLabelAddon } from '../utils/useLabelAddon';
import type { SwitchVariants } from '../variants';

type RemovedProps =
  | 'children'
  | 'className'
  | 'style'
  | 'isDisabled'
  | 'isReadOnly'
  | 'isRequired'
  | 'isSelected'
  | 'isInvalid'
  | 'slot';

export interface SwitchProps extends Omit<RAC.SwitchFieldProps, RemovedProps> {
  /**
   * Visual variant of the component. Which values exist is defined by the theme
   * and listed in the "Appearance" section of the component's documentation.
   */
  variant?: keyof SwitchVariants | (string & {});
  /**
   * Size of the component. Which values exist is defined by the theme and listed
   * in the "Appearance" section of the component's documentation.
   */
  size?: string;

  /**
   * Set the label of the switch.
   */
  label?: ReactNode;

  /**
   * Content on the label's first line, such as a `<Badge>` or `<ContextualHelp>`.
   * Keeps the track centred, and a badge is read as the switch's description.
   */
  addon?: ReactNode;

  /**
   * A helpful text.
   */
  description?: ReactNode;

  /**
   * If `true`, the switch is considered invalid and, if set, the `errorMessage`
   * is shown instead of the `description`.
   * @default false
   */
  error?: RAC.SwitchFieldProps['isInvalid'];

  /**
   * An error message shown when `error` is set.
   */
  errorMessage?: ReactNode;

  /**
   * Sets the width of the field. You can see allowed tokens here: https://tailwindcss.com/docs/width
   *
   * Numeric/scale values are spacing-scale tokens, not pixels: `width={64}`
   * resolves to `calc(var(--spacing) * 64)` ~= 16rem (256px), not 64px.
   * @default full
   */
  width?: WidthProp['width'];

  /**
   * Disables the switch.
   * @default false
   */
  disabled?: RAC.SwitchFieldProps['isDisabled'];

  /**
   * Set the switch to read-only.
   * @default false
   */
  readOnly?: RAC.SwitchFieldProps['isReadOnly'];

  /**
   * If `true`, the switch is required.
   * @default false
   */
  required?: RAC.SwitchFieldProps['isRequired'];

  /**
   * @deprecated Use `required` instead.
   */
  isRequired?: RAC.SwitchFieldProps['isRequired'];

  /**
   * With this prop you can set the switch selected.
   * @default false
   */
  selected?: RAC.SwitchFieldProps['isSelected'];
  /** Ref to the DOM element the component renders. */
  ref?: Ref<HTMLLabelElement>;
}

const Switch = ({
  variant,
  size,
  width = 'full',
  label,
  addon,
  description,
  error,
  errorMessage,
  selected,
  disabled,
  readOnly,
  required,
  isRequired,
  ref,
  ...rest
}: SwitchProps) => {
  const classNames = useClassNames({ component: 'Switch', size, variant });
  const props = {
    isDisabled: disabled,
    isReadOnly: readOnly,
    isRequired: required ?? isRequired,
    isSelected: selected,
    ...rest,
  } satisfies RAC.SwitchFieldProps;
  const { labelId, addonId, ariaProps } = useLabelAddon(label, addon, rest);

  const labelSlot = (label || addon) && (
    <div className={classNames.label}>
      {labelId ? <span id={labelId}>{label}</span> : label}
      {addon && <LabelAddon id={addonId}>{addon}</LabelAddon>}
    </div>
  );

  return (
    // The `SwitchButton` (the rendered `label`) carries the width, matching the
    // standalone layout.
    <BooleanField
      as={SwitchField}
      description={description}
      errorMessage={errorMessage}
      error={error}
      variant={variant}
      size={size}
      {...props}
      {...ariaProps}
    >
      <SwitchButton
        ref={ref}
        className={cn(
          'group/switch relative w-(--width)',
          classNames.container
        )}
        style={createWidthVar('width', width)}
      >
        {variant === 'settings' && labelSlot}
        <div className={classNames.track}>
          <div className={classNames.thumb} />
        </div>
        {variant !== 'settings' && labelSlot}
      </SwitchButton>
    </BooleanField>
  );
};

export { Switch };
