'use client';

import { useRef, useState } from 'react';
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
  // Saves can finish out of order. Only the newest save may roll back, so an
  // older one failing never undoes a newer change. And only a save newer than
  // the last confirmed one may update `savedRef`, so a success that finishes
  // while a newer save is still running still counts.
  const latestSaveIdRef = useRef(0);
  const confirmedSaveIdRef = useRef(0);
  // The newest save that failed and rolled the control back. If an older save
  // succeeds after that, the control shows what the server now holds.
  const rolledBackSaveIdRef = useRef(0);

  async function onChange(next: T) {
    const id = ++latestSaveIdRef.current;
    setValue(next);
    try {
      await save(next);
      if (id > confirmedSaveIdRef.current) {
        confirmedSaveIdRef.current = id;
        savedRef.current = next;
        if (rolledBackSaveIdRef.current === latestSaveIdRef.current) {
          setValue(next);
        }
      }
    } catch {
      if (latestSaveIdRef.current !== id) return;
      rolledBackSaveIdRef.current = id;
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
            // A newer change has started since, so retrying would undo it.
            onPress={() => {
              if (latestSaveIdRef.current === id) onChange(next);
            }}
          >
            Try again
          </Button>
        ),
      });
    }
  }

  return { value, onChange };
};
