import type { ReactNode, Ref } from 'react';
import { Children, isValidElement, useRef } from 'react';
import {
  Breadcrumb as RACBreadcrumb,
  Breadcrumbs as RACBreadcrumbs,
  BreadcrumbsProps as RACBreadcrumbsProps,
} from 'react-aria-components/Breadcrumbs';
import { Link } from 'react-aria-components/Link';
import { useObjectRef } from '@react-aria/utils';
import { cn, useClassNames } from '@marigold/system';
import { ChevronRight } from '../icons/ChevronRight';
import type { BreadcrumbsSizes, BreadcrumbsVariants } from '../variants';
import { BreadcrumbEllipsis } from './BreadcrumbEllipsis';
import { BreadcrumbsItem, BreadcrumbsItemProps } from './BreadcrumbsItem';
import { HiddenBreadcrumbs } from './HiddenBreadcrumbs';
import { useAutoCollapse } from './useAutoCollapse';

type RemovedProps = 'className' | 'style' | 'children' | 'isDisabled';

export interface BreadcrumbsProps extends Omit<
  RACBreadcrumbsProps<object>,
  RemovedProps
> {
  /**
   * Visual variant of the component. Which values exist is defined by the theme
   * and listed in the "Appearance" section of the component's documentation.
   */
  variant?: keyof BreadcrumbsVariants | (string & {});
  /**
   * Size of the component. Which values exist is defined by the theme and listed
   * in the "Appearance" section of the component's documentation.
   */
  size?: keyof BreadcrumbsSizes | (string & {});

  /**
   * Disables the breadcrumbs.
   * @default false
   */
  disabled?: RACBreadcrumbsProps<object>['isDisabled'];

  /**
   * Maximum number of visible items before the breadcrumbs collapse.
   * Set to `'auto'` to automatically collapse based on available space.
   * @default 'auto'
   */
  maxVisibleItems?: number | 'auto';

  /**
   * The breadcrumb items to be displayed.
   */
  children: ReactNode | ReactNode[];
}

const BreadcrumbsBase = ({
  children,
  variant,
  size,
  disabled,
  maxVisibleItems = 'auto',
  ref,
  ...props
}: BreadcrumbsProps & { ref?: Ref<HTMLOListElement> }) => {
  const {
    container,
    item: breadcrumbsItem,
    link,
    current,
  } = useClassNames({
    component: 'Breadcrumbs',
    variant,
    size,
  });

  const items = Children.toArray(children);
  const total = items.length;

  const objRef = useObjectRef(ref);
  const hiddenRef = useRef<HTMLDivElement>(null);

  const autoMax = useAutoCollapse(objRef, hiddenRef, total);

  const isAuto = maxVisibleItems === 'auto';
  const effectiveMax = isAuto ? autoMax : maxVisibleItems;

  // The hook signals "everything fits" with `null`, so any number it returns
  // asks for a collapse. Its count includes the ellipsis slot, which means a
  // count equal to `total` still hides one item: hence `>=` in auto mode,
  // where a numeric `maxVisibleItems` counts items and collapses on `>`.
  const shouldCollapse =
    typeof effectiveMax === 'number' &&
    effectiveMax >= 2 &&
    (isAuto ? total >= effectiveMax : total > effectiveMax);

  // When collapsed, show: [first, ellipsis, ...trailing, current]
  // effectiveMax=2: [ellipsis, current] (no first item)
  // effectiveMax=3: [first, ellipsis, current]
  // effectiveMax=4: [first, ellipsis, item(n-1), current]
  const sliceIndex = shouldCollapse
    ? effectiveMax === 2
      ? total - 1
      : total - (effectiveMax - 2)
    : 0;

  const hiddenItems = shouldCollapse
    ? effectiveMax === 2
      ? items.slice(0, -1)
      : items.slice(1, sliceIndex)
    : [];

  const displayedItems = shouldCollapse
    ? effectiveMax === 2
      ? [null, ...items.slice(sliceIndex)]
      : [items[0], null, ...items.slice(sliceIndex)]
    : items;

  const breadcrumbs = (
    <RACBreadcrumbs
      {...props}
      ref={objRef}
      isDisabled={disabled}
      className={cn(
        container,
        isAuto && 'flex-nowrap overflow-hidden whitespace-nowrap'
      )}
    >
      {displayedItems.map(item => {
        if (item === null) {
          return (
            <RACBreadcrumb key="ellipsis" className={breadcrumbsItem}>
              <BreadcrumbEllipsis hiddenItems={hiddenItems} />
              {/* Separator size is owned by the theme's Breadcrumbs `item`
                  slot (`[&_svg]:size-*`, scaled per size variant), which wins
                  over any width/height on the SVG — so no `size` prop here. */}
              <ChevronRight
                aria-hidden="true"
                data-testid="breadcrumb-chevronright"
              />
            </RACBreadcrumb>
          );
        }

        if (!isValidElement<BreadcrumbsItemProps>(item)) return null;

        const { href, children: itemChildren, ...ariaProps } = item.props;

        return (
          <RACBreadcrumb
            key={item.key}
            {...ariaProps}
            // Collapsing stops at [ellipsis, current]; if the current crumb
            // still does not fit, it truncates instead of being clipped.
            className={cn(breadcrumbsItem, isAuto && 'data-current:min-w-0')}
          >
            {({ isCurrent }) => (
              <>
                <Link
                  href={href}
                  className={cn(
                    link,
                    isCurrent && current,
                    isAuto && isCurrent && 'min-w-0 truncate'
                  )}
                >
                  {itemChildren}
                </Link>
                {!isCurrent && (
                  <ChevronRight
                    aria-hidden="true"
                    data-testid="breadcrumb-chevronright"
                  />
                )}
              </>
            )}
          </RACBreadcrumb>
        );
      })}
    </RACBreadcrumbs>
  );

  if (!isAuto) {
    return breadcrumbs;
  }

  return (
    <HiddenBreadcrumbs
      items={items}
      variant={variant}
      size={size}
      hiddenRef={hiddenRef}
    >
      {breadcrumbs}
    </HiddenBreadcrumbs>
  );
};

export const Breadcrumbs = Object.assign(BreadcrumbsBase, {
  Item: BreadcrumbsItem,
});
