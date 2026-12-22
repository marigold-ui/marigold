/**
 * Every typed `variant`/`size` prop is wired to the interface whose values
 * style it. A prop pointed at the wrong interface fails here.
 */
import type { ComponentProps } from 'react';
import type * as M from '@marigold/components';
import type {
  Breadcrumbs,
  Collapsible,
  FileField,
  Menu,
} from '@marigold/components';
import type {
  RowProps as LegacyRowProps,
  TableProps as LegacyTableProps,
} from '../../../../../packages/components/src/legacy';
import type { Equal, Expect, Literals } from '../equal';

type Wired<Prop, Interface> = Equal<Literals<Prop>, keyof Interface>;

export type Wiring = [
  Expect<Wired<M.AccordionProps['variant'], M.AccordionVariants>>,
  Expect<Wired<M.BadgeProps['variant'], M.BadgeVariants>>,
  Expect<Wired<M.BadgeProps['size'], M.BadgeSizes>>,
  Expect<Wired<M.BreadcrumbsProps['variant'], M.BreadcrumbsVariants>>,
  Expect<Wired<M.BreadcrumbsProps['size'], M.BreadcrumbsSizes>>,
  Expect<
    Wired<
      ComponentProps<typeof Breadcrumbs.Item>['variant'],
      M.BreadcrumbsVariants
    >
  >,
  Expect<
    Wired<ComponentProps<typeof Breadcrumbs.Item>['size'], M.BreadcrumbsSizes>
  >,
  Expect<Wired<M.ButtonProps['variant'], M.ButtonVariants>>,
  Expect<Wired<M.ButtonProps['size'], M.ButtonSizes>>,
  Expect<Wired<M.LinkButtonProps['variant'], M.ButtonVariants>>,
  Expect<Wired<M.LinkButtonProps['size'], M.ButtonSizes>>,
  Expect<Wired<M.ActionMenuProps['variant'], M.ButtonVariants>>,
  Expect<Wired<M.ActionMenuProps['size'], M.ButtonSizes>>,
  Expect<Wired<M.ButtonGroupProps['variant'], M.ButtonGroupVariants>>,
  Expect<Wired<M.ButtonGroupProps['size'], M.ButtonSizes>>,
  Expect<Wired<M.CardProps['variant'], M.CardVariants>>,
  Expect<Wired<M.CollapsibleProps['variant'], M.CollapsibleVariants>>,
  Expect<Wired<M.CollapsibleProps['size'], M.CollapsibleSizes>>,
  Expect<
    Wired<
      ComponentProps<typeof Collapsible.Trigger>['variant'],
      M.CollapsibleVariants
    >
  >,
  Expect<
    Wired<
      ComponentProps<typeof Collapsible.Trigger>['size'],
      M.CollapsibleSizes
    >
  >,
  Expect<Wired<M.DialogProps['size'], M.DialogSizes>>,
  Expect<Wired<M.DividerProps['variant'], M.DividerVariants>>,
  Expect<Wired<M.DrawerProps['size'], M.DrawerSizes>>,
  Expect<Wired<M.FileFieldProps['size'], M.FileFieldSizes>>,
  Expect<
    Wired<ComponentProps<typeof FileField.Item>['size'], M.FileFieldSizes>
  >,
  Expect<Wired<M.FileTriggerProps['size'], M.FileFieldSizes>>,
  // `IconButtonProps` is not exported, so the props come off the component.
  Expect<
    Wired<ComponentProps<typeof M.IconButton>['variant'], M.IconButtonVariants>
  >,
  Expect<Wired<M.LinkProps['variant'], M.LinkVariants>>,
  Expect<Wired<M.LinkProps['size'], M.LinkSizes>>,
  Expect<Wired<M.ListProps['size'], M.ListSizes>>,
  Expect<Wired<M.ListViewProps['variant'], M.ListViewVariants>>,
  Expect<Wired<M.LoaderProps['variant'], M.LoaderVariants>>,
  Expect<Wired<M.LoaderProps['size'], M.LoaderSizes>>,
  Expect<Wired<M.MenuProps['variant'], M.MenuVariants>>,
  Expect<Wired<M.MenuProps['size'], M.MenuSizes>>,
  Expect<
    Wired<ComponentProps<typeof Menu.Item>['variant'], M.MenuItemVariants>
  >,
  Expect<Wired<M.PanelProps['variant'], M.PanelVariants>>,
  Expect<Wired<M.PanelProps['size'], M.PanelSizes>>,
  Expect<Wired<M.PopoverProps['size'], M.PopoverSizes>>,
  Expect<Wired<M.ProgressCircleProps['variant'], M.ProgressCircleVariants>>,
  Expect<Wired<M.ProgressCircleProps['size'], M.ProgressCircleSizes>>,
  Expect<Wired<M.SegmentedControlProps['variant'], M.SegmentedControlVariants>>,
  Expect<Wired<M.SegmentedControlProps['size'], M.SegmentedControlSizes>>,
  Expect<Wired<M.SelectListProps['variant'], M.SelectListVariants>>,
  Expect<Wired<M.StepperProps['variant'], M.StepperVariants>>,
  Expect<Wired<M.StepperProps['size'], M.StepperSizes>>,
  Expect<Wired<M.SwitchProps['variant'], M.SwitchVariants>>,
  Expect<Wired<M.TableProps['variant'], M.TableVariants>>,
  Expect<Wired<M.TableProps['size'], M.TableSizes>>,
  Expect<Wired<M.TableRowProps['variant'], M.TableVariants>>,
  Expect<Wired<M.TableRowProps['size'], M.TableSizes>>,
  Expect<Wired<LegacyTableProps['variant'], M.LegacyTableVariants>>,
  Expect<Wired<LegacyRowProps['variant'], M.LegacyTableVariants>>,
  Expect<Wired<M.TextProps['variant'], M.TextVariants>>,
  Expect<Wired<M.ToggleButtonProps['size'], M.ToggleButtonSizes>>,
  Expect<Wired<M.ToggleButtonGroupProps['size'], M.ToggleButtonSizes>>,
  Expect<Wired<M.TooltipProps['variant'], M.TooltipVariants>>,
];
