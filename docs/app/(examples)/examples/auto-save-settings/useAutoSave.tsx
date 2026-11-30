'use client';

import { useCallback, useRef, useState } from 'react';
import { Button, useToast } from '@marigold/components';

/**
 * Saves a single setting the moment it changes. The control updates right
 * away, and if the save fails it returns to the last saved value and an error
 * toast offers a retry. Works for any discrete value: a Switch's boolean, a
 * Select's key, a Radio group's value.
 */
export const useAutoSave = <T,>(
  initialValue: T,
  label: string,
  save: (value: T) => Promise<void>
) => {
  const [value, setValue] = useState(initialValue);
  const { addToast } = useToast();
  // The value the server has confirmed, which a failed save falls back to.
  const savedRef = useRef(initialValue);
  // Only the newest save may roll back: an older one failing after a newer
  // change must not undo that change.
  const latestSaveIdRef = useRef(0);

  const onChange = useCallback(
    async function onChange(next: T) {
      const id = ++latestSaveIdRef.current;
      setValue(next);
      try {
        await save(next);
        if (latestSaveIdRef.current === id) savedRef.current = next;
      } catch {
        if (latestSaveIdRef.current !== id) return;
        setValue(savedRef.current);
        addToast({
          title: `Could not save "${label}"`,
          description:
            'It is back to its previous value. Check your connection and try again.',
          variant: 'error',
          action: (
            <Button
              size="small"
              variant="secondary"
              onPress={() => onChange(next)}
            >
              Try again
            </Button>
          ),
        });
      }
    },
    [addToast, label, save]
  );

  return { value, onChange };
};
