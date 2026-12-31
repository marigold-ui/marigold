import { use, useEffect, useId, useState } from 'react';
import type RAC from 'react-aria-components';
import { ButtonContext } from 'react-aria-components/Button';
import { ComboBoxStateContext } from 'react-aria-components/ComboBox';
import { InputContext } from 'react-aria-components/Input';
import { useSlottedContext } from 'react-aria-components/slots';
import type { TrayTriggerProps } from '../Tray/TrayTrigger';
import { openOnArrowKeys } from './openOnArrowKeys';
import { joinIds } from './useLabelAddon';

interface ComboBoxTrayTrigger {
  /** Props for the `Tray.Trigger` around the button and the tray. */
  trayProps: Pick<TrayTriggerProps, 'open' | 'onOpenChange'>;
  /** Props for the button that opens the tray. */
  triggerProps: RAC.ButtonProps;
  /** Props for the element that shows the field's text or the placeholder. */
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
 *
 * Closing the tray counts as the input's blur, which never fires because the
 * input unmounts with the tray. It runs after the close has rendered, so it
 * sees the text Escape put back.
 */
export const useComboBoxTrayTrigger = (): ComboBoxTrayTrigger => {
  const valueId = useId();
  const [open, setOpen] = useState(false);
  const button = useSlottedContext(ButtonContext);
  const input = useSlottedContext(InputContext);

  const state = use(ComboBoxStateContext);

  useEffect(() => {
    if (!open && state?.isFocused) {
      state.setFocused(false);
    }
  }, [open, state]);

  const label = input?.['aria-label'];
  const labelledBy = input?.['aria-labelledby'];

  return {
    trayProps: { open, onOpenChange: setOpen },
    triggerProps: {
      onKeyDown: openOnArrowKeys(() => setOpen(true)),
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
