/* eslint-disable @typescript-eslint/no-empty-object-type -- the interfaces are
   empty on purpose: a theme or an app fills them through module augmentation. */

/**
 * The `variant` and `size` values a component accepts are defined by the
 * theme, not by the component. Each interface below is empty here and gets
 * its keys from whoever declares them through module augmentation:
 *
 * - `@marigold/theme-rui` declares its own values. They load automatically
 *   when an app imports the theme.
 * - A theme outside this repo, or an app that adds values with
 *   `extendTheme`, declares its own the same way:
 *
 * ```ts
 * export {}; // a module, or the block replaces the package's types
 *
 * declare module '@marigold/components' {
 *   interface ButtonVariants {
 *     brand: true;
 *   }
 * }
 * ```
 *
 * The props stay open (`keyof ButtonVariants | (string & {})`). Declared keys
 * show up in autocomplete, any other string still typechecks. With nothing
 * declared, a prop is a plain `string`.
 *
 * Always augment `'@marigold/components'`, never the file a component lives
 * in or `@marigold/system`, or part of the values gets lost.
 */

export interface AccordionVariants {}

export interface BadgeVariants {}
export interface BadgeSizes {}

export interface BreadcrumbsVariants {}
export interface BreadcrumbsSizes {}

/** Also used by `LinkButton` and the `ActionMenu` trigger. */
export interface ButtonVariants {}
/** Also used by `LinkButton`, `ButtonGroup` and the `ActionMenu` trigger. */
export interface ButtonSizes {}

/** The variants that make sense on a whole group of buttons. */
export interface ButtonGroupVariants {}

export interface CardVariants {}

export interface CollapsibleVariants {}
export interface CollapsibleSizes {}

export interface DialogSizes {}

export interface DividerVariants {}

export interface DrawerSizes {}

export interface FileFieldSizes {}

export interface IconButtonVariants {}

export interface LinkVariants {}
export interface LinkSizes {}

export interface ListSizes {}

export interface ListViewVariants {}

export interface LoaderVariants {}
export interface LoaderSizes {}

export interface MenuVariants {}
export interface MenuSizes {}
export interface MenuItemVariants {}

export interface PanelVariants {}
export interface PanelSizes {}

export interface PopoverSizes {}

export interface ProgressCircleVariants {}
export interface ProgressCircleSizes {}

export interface SegmentedControlVariants {}
export interface SegmentedControlSizes {}

export interface SelectListVariants {}

export interface StepperVariants {}
export interface StepperSizes {}

export interface SwitchVariants {}

export interface TableVariants {}
export interface TableSizes {}

export interface LegacyTableVariants {}

export interface TextVariants {}

/** Used by `ToggleButton` and `ToggleButton.Group`. */
export interface ToggleButtonSizes {}

export interface TooltipVariants {}
