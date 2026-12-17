import { use } from 'react';
import { ComboBoxStateContext } from 'react-aria-components/ComboBox';

/**
 * Treats closing the `Tray` of a mobile ComboBox/Autocomplete as leaving the
 * field. Pass the result to `<Tray.Trigger onOpenChange>`.
 *
 * On large screens the input's blur commits the text: custom text is kept,
 * anything else goes back to the selected option or is cleared. On mobile the
 * input unmounts together with the tray, so that blur never arrives and
 * uncommitted text would stay behind.
 */
export const useComboBoxTrayCommit = () => {
  const state = use(ComboBoxStateContext);

  return (isOpen: boolean) => {
    if (!isOpen) {
      state?.setFocused(false);
    }
  };
};
