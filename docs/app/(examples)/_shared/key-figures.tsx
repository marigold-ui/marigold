import type { ReactNode } from 'react';
import {
  DataList,
  Inline,
  NumericFormat,
  Panel,
  Text,
  VisuallyHidden,
} from '@marigold/components';
import { ArrowDown, ArrowUp } from '@marigold/icons';
import type { NumericFormatProps } from '@marigold/system';

// The key figures on the Dashboard and Analytics pages: one vertical DataList
// with large values. A change against the previous period is small text next
// to the figure: its arrow shows which way it went, and the arrow's colour,
// set by the variant, whether that is good: a falling refund rate is
// `positive`. Colour alone does not carry that meaning
// (WCAG 1.4.1), so the change also says "improvement" or "decline" to screen
// readers, and the muted text after it names what it compares against. A
// neutral fact ("1 added") stays muted text.
//
// The change is a number, formatted like the figure itself, with the sign
// always shown. A unit Intl has no name for, such as percentage points, goes
// in `suffix`.
export interface KeyFigure {
  label: string;
  value: ReactNode;
  change?: {
    /** The change as a number: `0.094` with `format.style: 'percent'` shows "+9.4%". */
    value: number;
    /** How the number is formatted, as on `NumericFormat`. */
    format?: Omit<NumericFormatProps, 'value' | 'signDisplay'>;
    /** A unit after the number that Intl cannot format, such as "pt". */
    suffix?: string;
    variant: 'positive' | 'negative';
    /** What the change compares against, such as "vs previous 30 days". */
    against: string;
  };
  hint?: string;
}

export interface KeyFiguresProps {
  /** Names the list for screen readers, such as "Last 30 days". */
  label: string;
  figures: KeyFigure[];
}

export const KeyFigures = ({ label, figures }: KeyFiguresProps) => (
  <Panel>
    <Panel.Content>
      <DataList orientation="vertical" size="large" aria-label={label}>
        {figures.map(({ label, value, change, hint }) => {
          const note = change ? change.against : hint;
          return (
            <DataList.Item key={label}>
              <DataList.Label>{label}</DataList.Label>
              <DataList.Value>
                <Inline space="related" alignY="center">
                  {value}
                  {change ? (
                    <Text as="span" variant={change.variant} fontSize="sm">
                      {change.value > 0 ? (
                        <ArrowUp size={14} aria-hidden />
                      ) : change.value < 0 ? (
                        <ArrowDown size={14} aria-hidden />
                      ) : null}
                      <NumericFormat
                        value={change.value}
                        signDisplay="exceptZero"
                        {...change.format}
                      />
                      {change.suffix}
                      <VisuallyHidden>
                        {change.variant === 'positive'
                          ? ', improvement'
                          : ', decline'}
                      </VisuallyHidden>
                    </Text>
                  ) : null}
                </Inline>
                {note ? (
                  <Text variant="muted" fontSize="xs">
                    {note}
                  </Text>
                ) : null}
              </DataList.Value>
            </DataList.Item>
          );
        })}
      </DataList>
    </Panel.Content>
  </Panel>
);
