import type { ReactNode, Ref } from 'react';
import { useMemo } from 'react';
import type RAC from 'react-aria-components';
import { GridListItem as RACGridListItem } from 'react-aria-components/GridList';
import { TextContext } from 'react-aria-components/Text';
import { Provider } from 'react-aria-components/slots';
import { cn } from '@marigold/system';
import { ButtonContext as MarigoldButtonContext } from '../Button/Context';
import { MediaContext } from '../Media/Context';
import { Check } from '../icons/Check';
import { GridSelectionIndicator } from '../utils/GridSelectionIndicator';
import { useMergedTextSlots } from '../utils/useMergedTextSlots';
import { useSelectListContext } from './Context';

type RemovedProps = 'className' | 'style' | 'isDisabled';

export interface SelectListOptionProps extends Omit<
  RAC.GridListItemProps<object>,
  RemovedProps
> {
  /** Children of the component. */
  children?: ReactNode;
  /**
   * Whether the option is disabled.
   * @default false
   */
  disabled?: RAC.GridListItemProps<object>['isDisabled'];
  /** Ref to the DOM element the component renders. */
  ref?: Ref<HTMLDivElement>;
}

interface OptionChildrenProps {
  children: ReactNode;
  labelClassName?: string;
  descriptionClassName?: string;
  actionClassName?: string;
  mediaClassName?: string;
}

// Inject the option's theme slot classNames: merge into RAC's TextContext (to keep aria wiring) and cascade the action slot class + `ghost` via Marigold's ButtonContext.
const OptionChildren = ({
  children,
  labelClassName,
  descriptionClassName,
  actionClassName,
  mediaClassName,
}: OptionChildrenProps) => {
  const textContextValue = useMergedTextSlots({
    label: labelClassName,
    description: descriptionClassName,
  });

  // Marigold Button/LinkButton/ActionMenu read the Marigold ButtonContext, so the action slot className and the `ghost` default live here. A local `variant` still wins.
  const marigoldButtonContextValue = useMemo(
    () => ({ variant: 'ghost', className: actionClassName }),
    [actionClassName]
  );

  // Placement and bleed for `<Media>` live in the theme's media slot.
  const mediaContextValue = useMemo(
    () => ({ className: mediaClassName }),
    [mediaClassName]
  );

  return (
    <Provider
      values={[
        [TextContext, textContextValue],
        [MarigoldButtonContext, marigoldButtonContextValue],
        [MediaContext, mediaContextValue],
      ]}
    >
      {children}
    </Provider>
  );
};

// Grid tiles show a check badge over the image instead of a radio or
// checkbox. Decorative: the row itself carries aria-selected.
const TileBadge = ({ className }: { className?: string }) => (
  <span aria-hidden="true" className={cn(className, 'z-10')}>
    <Check size="12" strokeWidth="4" />
  </span>
);

export const SelectListOption = ({
  children,
  disabled,
  textValue,
  ref,
  ...props
}: SelectListOptionProps) => {
  const { classNames, disabled: listDisabled, layout } = useSelectListContext();
  const resolvedTextValue =
    textValue ?? (typeof children === 'string' ? children : undefined);

  return (
    <RACGridListItem
      isDisabled={disabled ?? listDisabled}
      textValue={resolvedTextValue}
      {...props}
      className={cn(
        classNames?.item,
        'px-(--selectlist-item-px) py-(--selectlist-item-py)'
      )}
      ref={ref}
    >
      {({ selectionMode, isSelected, isDisabled }) => (
        <>
          {layout !== 'grid' ? (
            <GridSelectionIndicator
              selectionMode={selectionMode}
              isSelected={isSelected}
              isDisabled={isDisabled}
              className={classNames?.indicator}
            />
          ) : (
            selectionMode !== 'none' && (
              <TileBadge className={classNames?.indicator} />
            )
          )}
          <OptionChildren
            labelClassName={classNames?.label}
            descriptionClassName={classNames?.description}
            actionClassName={classNames?.action}
            mediaClassName={classNames?.media}
          >
            {children}
          </OptionChildren>
        </>
      )}
    </RACGridListItem>
  );
};
