import { type ReactNode, type Ref, use } from 'react';
import type RAC from 'react-aria-components';
import { Text } from 'react-aria-components/Text';
import type { AriaLabelingProps } from '@marigold/types';
import type { SlotProps } from '../types';
import { ItemLabelContext } from '../utils/ItemLabelContext';

type RemovedProps = 'className' | 'style' | 'elementType' | 'slot';

export interface TextValueProps
  extends Omit<RAC.TextProps, RemovedProps>, AriaLabelingProps, SlotProps {
  /**
   * The element type to render.
   * @default 'span'
   */
  as?: 'div' | 'p' | 'span';
  /**
   * The element id.
   */
  id?: string;
  /** Children of the component. */
  children?: ReactNode;
  /** Ref to the DOM element the component renders. */
  ref?: Ref<HTMLElement>;
}

const TextValue = ({
  as = 'span',
  slot = 'label',
  children,
  ref,
  ...props
}: TextValueProps) => {
  const decorate = use(ItemLabelContext);

  return (
    // `slot` may be `null` (opt out of inherited slot context). RAC's
    // `TextProps` narrows slot to `string`, but `useContextProps` (used
    // internally by `<Text>`) accepts `null` at runtime.
    <Text
      elementType={as}
      slot={slot as string | undefined}
      ref={ref}
      {...props}
    >
      {/* Reset, so a nested TextValue doesn't decorate a second time. */}
      <ItemLabelContext value={null}>
        {slot === 'label' && decorate ? decorate(children) : children}
      </ItemLabelContext>
    </Text>
  );
};

export { TextValue };
