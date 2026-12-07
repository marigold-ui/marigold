import type { ReactNode } from 'react';
import { use, useLayoutEffect, useRef, useState } from 'react';
import {
  FieldError,
  FieldErrorContext,
} from 'react-aria-components/FieldError';
import { getOwnerDocument, useGlobalListeners } from '@react-aria/utils';
import type { ValidationResult } from '@react-types/shared';
import { cn, createVar, useClassNames } from '@marigold/system';
import { Description } from '../Description/Description';
import { TriangleAlert } from '../icons/TriangleAlert';

// Props
// ---------------
export interface HelpTextProps {
  variant?: string;
  size?: string;
  /**
   * A helpful text.
   */
  description?: ReactNode;
  /**
   * An error message.
   */
  errorMessage?: ReactNode | ((v: ValidationResult) => ReactNode);
}

// Component
// ---------------
export const HelpText = ({
  variant,
  size,
  description,
  errorMessage,
  ...props
}: HelpTextProps) => {
  const classNames = useClassNames({
    component: 'HelpText',
    variant,
    size,
  });
  const ctx = use(FieldErrorContext);
  const isInvalid = Boolean(ctx?.isInvalid);
  const containerRef = useRef<HTMLDivElement>(null);
  const pressRef = useRef<{ height: number; doc: Document }>(undefined);
  const [heldHeight, setHeldHeight] = useState<number>();
  const { addGlobalListener, removeAllGlobalListeners } = useGlobalListeners();

  // Keep a cleared error's space until the click that cleared it has landed.
  useLayoutEffect(() => {
    if (!isInvalid && !pressRef.current) return;

    const doc = pressRef.current?.doc ?? getOwnerDocument(containerRef.current);
    if (isInvalid) {
      addGlobalListener(
        doc,
        'pointerdown',
        () => {
          if (!containerRef.current) return;
          pressRef.current = {
            height: containerRef.current.getBoundingClientRect().height,
            doc,
          };
        },
        true
      );
    } else {
      setHeldHeight(pressRef.current?.height);
    }

    // React Aria decides a press on click and stops it, so capture it.
    // Presses without a click end at the context menu or the next key.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const release = () => {
      clearTimeout(timer);
      pressRef.current = undefined;
      if (isInvalid) return;
      setHeldHeight(undefined);
      removeAllGlobalListeners();
    };
    // One function per type: useGlobalListeners keys listeners by function.
    for (const type of ['click', 'pointercancel', 'contextmenu', 'keydown']) {
      addGlobalListener(doc, type, () => release(), true);
    }
    // A mouse released outside the window fires no click.
    // Touch blurs only after pointerup, so it waits for the click.
    addGlobalListener(
      doc,
      'pointerup',
      e => {
        if (e.pointerType !== 'touch') timer = setTimeout(release);
      },
      true
    );

    return () => {
      clearTimeout(timer);
      removeAllGlobalListeners();
      setHeldHeight(undefined);
    };
  }, [isInvalid, addGlobalListener, removeAllGlobalListeners]);

  // Prevent rendering anything if no error/description should be shown.
  if (!description && !isInvalid && heldHeight === undefined) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        // Wrap at the nearest field's fixed width. Without one this resolves to 100%.
        'in-field:mt-1 max-w-(--field-width) wrap-anywhere hyphens-auto',
        heldHeight !== undefined && 'h-(--held-height)',
        classNames.container
      )}
      style={createVar({
        'held-height': heldHeight === undefined ? undefined : `${heldHeight}px`,
      })}
    >
      <FieldError {...props} className="flex flex-col">
        {validation => {
          /**
           * Prefer custom error messages, fallback to native errors ones.
           *
           * Note that we can not merge custom and native error messages,
           * because we can not distinguish the type of error messages
           * in the native ones since it is just an array of strings.
           */
          const messages =
            (typeof errorMessage === 'function'
              ? errorMessage(validation)
              : errorMessage) || validation.validationErrors;

          // `items-start` keeps the icon on the first line once a message
          // wraps, which it now does instead of overflowing.
          return (Array.isArray(messages) ? messages : [messages]).map(
            (msg, idx) => (
              // eslint-disable-next-line @eslint-react/no-array-index-key -- messages are plain strings that can repeat, so content is no unique key; the list is stateless and only changes as a whole
              <div key={idx} className="flex items-start justify-start gap-1">
                <TriangleAlert
                  className={cn('h-4 w-4 shrink-0', classNames.icon)}
                />
                {msg}
              </div>
            )
          );
        }}
      </FieldError>
      {/* Wait for the click, a taller description would move it too. */}
      {isInvalid || !description || heldHeight !== undefined ? null : (
        <Description>{description}</Description>
      )}
    </div>
  );
};
