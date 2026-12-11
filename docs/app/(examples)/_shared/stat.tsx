import type { ReactNode } from 'react';
import {
  Badge,
  Card,
  Inline,
  NumericFormat,
  Stack,
  Text,
  VisuallyHidden,
} from '@marigold/components';
import type { NumericFormatProps } from '@marigold/system';

// One figure on the Dashboard and Analytics tiles. A change against the
// previous period is a signal, so it is a badge, and its variant says whether
// the change is good, not which way it went: a falling refund rate is
// `success`. Colour alone does not carry that meaning (WCAG 1.4.1), so the
// badge also says "improvement" or "decline" to screen readers, and the muted
// text after it names what the change compares against. A neutral fact
// ("1 added") stays muted text.
//
// The change is a number, formatted like the figure itself, with the sign
// always shown. A unit Intl has no name for, such as percentage points, goes
// in `suffix`.
export interface StatProps {
  label: string;
  value: ReactNode;
  change?: {
    /** The change as a number: `0.094` with `format.style: 'percent'` shows "+9.4%". */
    value: number;
    /** How the number is formatted, as on `NumericFormat`. */
    format?: Omit<NumericFormatProps, 'value' | 'signDisplay'>;
    /** A unit after the number that Intl cannot format, such as "pt". */
    suffix?: string;
    variant: 'success' | 'error';
    /** What the change compares against, such as "vs previous 30 days". */
    against: string;
  };
  hint?: string;
}

export const Stat = ({ label, value, change, hint }: StatProps) => (
  <Card stretch aria-label={label}>
    <Card.Content>
      <Stack space="tight">
        <Text variant="muted" fontSize="sm">
          {label}
        </Text>
        <Inline space="related" alignY="center">
          <Text fontSize="4xl" weight="semibold">
            {value}
          </Text>
          {change ? (
            <Badge variant={change.variant}>
              <NumericFormat
                value={change.value}
                signDisplay="exceptZero"
                {...change.format}
              />
              {change.suffix}
              <VisuallyHidden>
                {change.variant === 'success' ? ', improvement' : ', decline'}
              </VisuallyHidden>
            </Badge>
          ) : null}
        </Inline>
        {change || hint ? (
          <Text variant="muted" fontSize="xs">
            {change ? change.against : hint}
          </Text>
        ) : null}
      </Stack>
    </Card.Content>
  </Card>
);
