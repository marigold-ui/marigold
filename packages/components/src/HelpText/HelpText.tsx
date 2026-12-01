import type { ReactNode } from 'react';
import { use } from 'react';
import {
  FieldError,
  FieldErrorContext,
} from 'react-aria-components/FieldError';
import type { ValidationResult } from '@react-types/shared';
import { cn, useClassNames } from '@marigold/system';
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

  // Prevent rendering anything if no error/description should be shown.
  if (!description && !ctx?.isInvalid) {
    return null;
  }

  return (
    <div
      className={cn(
        // Inside a field with a fixed `width`, wrap at that width instead of
        // widening the field. Outside a field `--field-width` is unset, so the
        // max-width falls back to none.
        'in-field:mt-1 max-w-(--field-width) wrap-anywhere hyphens-auto',
        classNames.container
      )}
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
      {ctx && ctx.isInvalid ? null : <Description>{description}</Description>}
    </div>
  );
};
