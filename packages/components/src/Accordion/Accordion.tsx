import type { CSSProperties } from 'react';
import type RAC from 'react-aria-components';
import { DisclosureGroup } from 'react-aria-components/DisclosureGroup';
import type {
  InsetSpacingTokens,
  PaddingSpacingTokens,
  SpaceProp,
  SpacingTokens,
} from '@marigold/system';
import {
  createSpacingVar,
  createVar,
  resolveInsetAxes,
  useClassNames,
} from '@marigold/system';
import type { AccordionVariants } from '../variants';
import { AccordionProvider } from './AccordionContext';
import { AccordionHeader } from './AccordionHeader';
import { AccordionItem } from './AccordionItem';
import { AccordionPanel } from './AccordionPanel';

// Props
// ---------------
type RemovedProps = 'isDisabled';

interface AccordionBaseProps extends Omit<
  RAC.DisclosureGroupProps,
  RemovedProps
> {
  /**
   * Visual variant of the component. Which values exist is defined by the theme
   * and listed in the "Appearance" section of the component's documentation.
   */
  variant?: keyof AccordionVariants | (string & {});
  /**
   * Size of the component. Which values exist is defined by the theme and listed
   * in the "Appearance" section of the component's documentation.
   */
  size?: string;
  /** Whether all items are disabled. */
  disabled?: RAC.DisclosureGroupProps['isDisabled'];
  /** Whether the header should stick to the top when scrolling. */
  stickyHeader?: boolean;
  /** Position of the icon in the header. */
  iconPosition?: 'right' | 'left';
  /**
   * Vertical space between the direct children of every `Accordion.Content`.
   * Unset, the children keep their normal block flow.
   */
  space?: SpaceProp<SpacingTokens>['space'];
}

/**
 * Padding applied to every item. Either set `p` for the content on all sides,
 * or use `px`/`py` to control the axes separately. Setting both forms is a
 * TypeScript error, as on `<Card>` and `<Panel>`. Unset, the theme's padding
 * applies, and inside a bled container the horizontal padding follows its
 * inset.
 */
type AccordionPaddingProps =
  | {
      /**
       * Padding of the content on all sides. Its horizontal part also moves
       * the header, so title and content stay aligned. Cannot be combined
       * with `px` or `py`.
       */
      p?: SpaceProp<InsetSpacingTokens>['space'];
      px?: never;
      py?: never;
    }
  | {
      p?: never;
      /**
       * Horizontal padding of header and content, so title and content stay
       * aligned. Wins over the inset of a bled container.
       */
      px?: SpaceProp<PaddingSpacingTokens>['space'];
      /** Vertical padding of the content. The header is not affected. */
      py?: SpaceProp<PaddingSpacingTokens>['space'];
    };

export type AccordionProps = AccordionBaseProps & AccordionPaddingProps;

// Helpers
// ---------------
const spacingVars = ({
  space,
  p,
  px,
  py,
}: Pick<AccordionProps, 'space' | 'p' | 'px' | 'py'>): CSSProperties => {
  // `resolveInsetAxes` needs a default, but unset props must leave the theme's
  // padding alone, so only resolve when `p` is set.
  const padding =
    p === undefined
      ? { px, py }
      : resolveInsetAxes({ p, defaultInset: 'collapsed' });
  return {
    ...(padding.px !== undefined &&
      createSpacingVar('accordion-px', `${padding.px}`)),
    ...(padding.py !== undefined && {
      ...createSpacingVar('accordion-pt', `${padding.py}`),
      ...createSpacingVar('accordion-pb', `${padding.py}`),
    }),
    ...(space !== undefined && createSpacingVar('accordion-gap', `${space}`)),
    // Set on every root, so a nested Accordion never inherits it. Only `space`
    // makes the content a gapped column, default content keeps its block flow
    // (collapsing margins, inline children).
    ...createVar({
      'accordion-display': space === undefined ? 'block' : 'flex',
    }),
  };
};

// Component
// ---------------
export const Accordion = ({
  children,
  disabled,
  variant,
  size,
  stickyHeader = false,
  iconPosition = 'right',
  space,
  p,
  px,
  py,
  style,
  ...props
}: AccordionProps) => {
  const classNames = useClassNames({ component: 'Accordion', variant, size });
  const vars = spacingVars({ space, p, px, py });

  return (
    <AccordionProvider
      value={{
        classNames,
        stickyHeader,
        iconPosition,
      }}
    >
      <DisclosureGroup
        {...props}
        isDisabled={disabled}
        className={classNames.container}
        // Known exception to "no `style`": it was inherited from RAC before the
        // spacing props, so it stays to avoid a breaking change. Merge into it,
        // in its render-prop form too, with the spacing variables winning.
        style={
          typeof style === 'function'
            ? renderProps => ({ ...style(renderProps), ...vars })
            : { ...style, ...vars }
        }
      >
        {children}
      </DisclosureGroup>
    </AccordionProvider>
  );
};
Accordion.Header = AccordionHeader;
Accordion.Content = AccordionPanel;
Accordion.Item = AccordionItem;
