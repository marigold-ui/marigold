import type RAC from 'react-aria-components';
import { SelectionIndicator } from 'react-aria-components/SelectionIndicator';
import { Tab as RACTab } from 'react-aria-components/Tabs';
import { cn } from '@marigold/system';
import { useTabContext } from './Context';

// Props
// ----------------------
export type TabProps = Omit<
  RAC.TabProps,
  'className' | 'style' | 'isDisabled'
> & {
  /**
   * If `true`, the tab is disabled and cannot be selected or pressed.
   * @default false
   */
  disabled?: boolean;
  /**
   * @deprecated Use `disabled` instead.
   */
  isDisabled?: boolean;
};

// Component
// ----------------------
const Tab = (props: TabProps) => {
  const { classNames } = useTabContext();
  const {
    children: content,
    disabled,
    isDisabled: isDisabledProp,
    ...restProps
  } = props;
  return (
    <RACTab
      {...restProps}
      isDisabled={disabled ?? isDisabledProp}
      className={({ isDisabled }) =>
        cn(
          'flex cursor-pointer justify-center',
          isDisabled && 'cursor-not-allowed',
          classNames.tab
        )
      }
    >
      {renderProps => (
        <>
          {/* Internal check to support both functional and static children */}
          {typeof content === 'function' ? content(renderProps) : content}

          <SelectionIndicator
            data-testid="tab-indicator"
            className={cn('rounded-none', classNames.tabIndicator)}
          />
        </>
      )}
    </RACTab>
  );
};

export { Tab };
