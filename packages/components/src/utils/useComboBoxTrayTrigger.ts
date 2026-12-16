import { use, useId } from 'react';
import type RAC from 'react-aria-components';
import { ButtonContext } from 'react-aria-components/Button';
import { InputContext } from 'react-aria-components/Input';
import { joinIds } from './useLabelAddon';

interface ComboBoxTrayTrigger {
  /** Props for the button that opens the tray. */
  triggerProps: RAC.ButtonProps;
  /** Props for the element that shows the selected value or the placeholder. */
  valueProps: { id: string };
}

/**
 * Makes the button that opens the `Tray` of a mobile ComboBox/Autocomplete
 * stand in for the field.
 *
 * `useComboBox` expects a text input next to its button. So it takes the button
 * out of the tab order, names it "Show suggestions" and puts the field's label,
 * description and error message on the input. On mobile that input only exists
 * inside the open tray, which leaves nothing to tab to. This takes the labelling
 * from the input's context and combines it the way `useSelect` does: value
 * first, then label.
 */
export const useComboBoxTrayTrigger = (): ComboBoxTrayTrigger => {
  const valueId = useId();
  // Both contexts also cover slotted values. RAC's ComboBox provides plain
  // props objects.
  const button = use(ButtonContext) as RAC.ButtonProps | null;
  const input = use(InputContext) as RAC.InputProps | null;

  const label = input?.['aria-label'];
  const labelledBy = input?.['aria-labelledby'];

  return {
    triggerProps: {
      excludeFromTabOrder: false,
      'aria-label': label,
      'aria-labelledby': joinIds(
        valueId,
        labelledBy,
        // The button refers to itself to add its own `aria-label`.
        label && !labelledBy ? button?.id : undefined
      ),
      'aria-describedby': input?.['aria-describedby'],
    },
    valueProps: { id: valueId },
  };
};
