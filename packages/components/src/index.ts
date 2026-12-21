// Core exports
export * from './types';
export * from './variants';
// Explicit named re-exports (not `export *`) so bundlers can statically see
// which runtime values the barrel forwards from `react-aria-components` and
// `@marigold/system`, keeping them tree-shakeable.
export {
  useAsyncList,
  useListData,
  useDragAndDrop,
  useLandmark,
  DateFormat,
  NumericFormat,
} from './hooks';
export type { AriaLandmarkRole, AriaLandmarkProps } from './hooks';

// Component exports
export { Accordion } from './Accordion/Accordion';
export type { AccordionProps } from './Accordion/Accordion';

export { AppShell } from './AppShell/AppShell';
export type { AppShellProps } from './AppShell/AppShell';

export { ActionBar } from './ActionBar/ActionBar';
export type { ActionBarProps } from './ActionBar/ActionBar';
export { useActionBar } from './ActionBar/useActionBar';

export type {
  UseActionBarProps,
  UseActionBarReturn,
} from './ActionBar/useActionBar';

export { Aside } from './Aside/Aside';
export type { AsideProps } from './Aside/Aside';

export { Aspect } from './Aspect/Aspect';
export type { AspectProps } from './Aspect/Aspect';

export { Autocomplete } from './Autocomplete/Autocomplete';
export type { AutocompleteProps } from './Autocomplete/Autocomplete';

export { Badge } from './Badge/Badge';
export type { BadgeProps } from './Badge/Badge';

export { Breadcrumbs } from './Breadcrumbs/Breadcrumbs';
export type { BreadcrumbsProps } from './Breadcrumbs/Breadcrumbs';

export { Button } from './Button/Button';
export type { ButtonProps } from './Button/Button';
export { ButtonContext } from './Button/Context';
export type { ButtonContextValue } from './Button/Context';

export { ButtonGroup } from './ButtonGroup/ButtonGroup';
export type { ButtonGroupProps } from './ButtonGroup/ButtonGroup';

export { Calendar } from './Calendar/Calendar';
export type { CalendarProps } from './Calendar/Calendar';

export { useDatePresets, useDateRangePresets } from './Calendar/usePresets';
export type { ResolvedPreset } from './Calendar/usePresets';
export type {
  BuiltInDatePresetKey,
  BuiltInDateRangePresetKey,
  CustomDatePreset,
  CustomDateRangePreset,
  DatePreset,
  DateRange,
  DateRangePreset,
} from './Calendar/presets';

// Date values and helpers for the date components, so an app does not need to
// install `@internationalized/date` itself. A deliberate list, not `export *`,
// so a new version of that package cannot add to Marigold's public API.
export {
  CalendarDate,
  CalendarDateTime,
  Time,
  ZonedDateTime,
  fromDate,
  getLocalTimeZone,
  isSameDay,
  isWeekend,
  maxDate,
  minDate,
  now,
  parseAbsoluteToLocal,
  parseDate,
  parseDateTime,
  parseTime,
  parseZonedDateTime,
  toCalendarDate,
  toCalendarDateTime,
  toTime,
  today,
} from '@internationalized/date';
export type { DateDuration } from '@internationalized/date';
export type { DateValue, TimeValue } from 'react-aria-components';

export { Card } from './Card/Card';
export type { CardProps } from './Card/Card';

export { Center } from './Center/Center';
export type { CenterProps } from './Center/Center';

export { CheckboxGroup } from './Checkbox/CheckboxGroup';
export type { CheckboxGroupProps } from './Checkbox/CheckboxGroup';

export { Checkbox } from './Checkbox/Checkbox';
export type { CheckboxProps } from './Checkbox/Checkbox';

/** @internal */
export { CloseButton } from './CloseButton/CloseButton';

/** @internal */
export { Collapsible } from './Collapsible/Collapsible';
export type { CollapsibleProps } from './Collapsible/Collapsible';

export { Columns } from './Columns/Columns';
export type { ColumnsProps } from './Columns/Columns';

export { ComboBox } from './ComboBox/ComboBox';
export type { ComboBoxProps } from './ComboBox/ComboBox';

export { CommandPalette } from './CommandPalette/CommandPalette';
export type {
  CommandPaletteProps,
  CommandPaletteSearchState,
} from './CommandPalette/CommandPalette';
export type { CommandPaletteButtonProps } from './CommandPalette/CommandPaletteButton';
export type { CommandPaletteGroupProps } from './CommandPalette/CommandPaletteGroup';
export type { CommandPaletteItemProps } from './CommandPalette/CommandPaletteItem';
export type { CommandPaletteTriggerProps } from './CommandPalette/CommandPaletteTrigger';

export { Container } from './Container/Container';
export type { ContainerProps } from './Container/Container';

export { ContextualHelp } from './ContextualHelp/ContextualHelp';
export type { ContextualHelpProps } from './ContextualHelp/ContextualHelp';

export { DateField } from './DateField/DateField';
export type { DateFieldProps } from './DateField/DateField';

export { DatePicker } from './DatePicker/DatePicker';
export type { DatePickerProps } from './DatePicker/DatePicker';

export { DateRangePicker } from './DateRangePicker/DateRangePicker';
export type { DateRangePickerProps } from './DateRangePicker/DateRangePicker';

export { DataList } from './DataList/DataList';
export type { DataListProps, DataListGroupProps } from './DataList/DataList';
export type {
  DataListItemProps,
  DataListLabelProps,
  DataListValueProps,
} from './DataList/DataListItem';
export { Description } from './Description/Description';
export type { DescriptionProps } from './Description/Description';

export { Dialog } from './Dialog/Dialog';
export type { DialogProps } from './Dialog/Dialog';
export { ConfirmationDialog } from './Dialog/ConfirmationDialog';
export type { ConfirmationDialogProps } from './Dialog/ConfirmationDialog';
export { useConfirmation } from './Dialog/useConfirmation';
/** @internal */
export { ConfirmationProvider } from './Dialog/useConfirmation';
/** @internal */
export { ConfirmationContext } from './Dialog/useConfirmation';
export type {
  ConfirmationResult,
  ConfirmationConfig,
  ConfirmationFn,
} from './Dialog/useConfirmation';

export { Divider } from './Divider/Divider';
export type { DividerProps } from './Divider/Divider';

export { Drawer } from './Drawer/Drawer';
export type { DrawerProps } from './Drawer/Drawer';

export { EmptyState } from './EmptyState/EmptyState';
export type { EmptyStateProps } from './EmptyState/EmptyState';

export { ErrorState } from './ErrorState/ErrorState';
export type { ErrorStateProps } from './ErrorState/ErrorState';

/** @internal */
export { FieldBase } from './FieldBase/FieldBase';
export type { FieldBaseProps } from './FieldBase/FieldBase';

export type { FileTriggerProps } from './FileField/FileTrigger';
export { FileField } from './FileField/FileField';
export type { FileFieldProps } from './FileField/FileField';

export { OverflowRegion } from './OverflowRegion/OverflowRegion';
export type {
  OverflowRegionProps,
  OverflowRegionState,
} from './OverflowRegion/OverflowRegion';

export { Form } from './Form/Form';
export type { FormProps } from './Form/Form';

export { Grid } from './Grid/Grid';
export type { GridProps } from './Grid/Grid';

export { Headline } from './Headline/Headline';
export type { HeadlineProps } from './Headline/Headline';

/** @internal */
export { HelpText } from './HelpText/HelpText';
export type { HelpTextProps } from './HelpText/HelpText';

export { IconButton } from './IconButton/IconButton';

export { Inline } from './Inline/Inline';
export type { InlineProps } from './Inline/Inline';

/** @internal */
export { Input } from './Input/Input';
export type { InputProps } from './Input/Input';
/** @internal */
export { SearchInput } from './Input/SearchInput';
export type { SearchInputProps } from './Input/SearchInput';

export { Inset } from './Inset/Inset';
export type { InsetProps } from './Inset/Inset';

export { Keyboard } from './Keyboard/Keyboard';
export type { KeyboardProps } from './Keyboard/Keyboard';

/** @internal */
export { Label } from './Label/Label';
export type { LabelProps } from './Label/Label';

export { Link } from './Link/Link';
export type { LinkProps } from './Link/Link';

export { LinkButton } from './LinkButton/LinkButton';
export type { LinkButtonProps } from './LinkButton/LinkButton';

export { List } from './List/List';
export type { ListProps } from './List/List';

/** @internal */
export { ListBox } from './ListBox/ListBox';
export type { ListBoxProps } from './ListBox/ListBox';

export { ListView } from './ListView/ListView';
export type { ListViewProps } from './ListView/ListView';
export type { ListViewItemProps } from './ListView/ListViewItem';

export { ActionMenu } from './Menu/ActionMenu';
export type { ActionMenuProps } from './Menu/ActionMenu';
/** @internal */
export { ActionMenuContext } from './Menu/ActionMenuContext';

export { Menu } from './Menu/Menu';
export type { MenuProps } from './Menu/Menu';

export { NumberField } from './NumberField/NumberField';
export type { NumberFieldProps } from './NumberField/NumberField';

/** @internal */
export { Modal } from './Overlay/Modal';
export type { ModalProps } from './Overlay/Modal';

/** @internal */
export { NonModal } from './Overlay/NonModal';
export type { NonModalProps } from './Overlay/NonModal';

/** @internal */
export { Underlay } from './Overlay/Underlay';
export type { UnderlayProps } from './Overlay/Underlay';

export { Page } from './Page/Page';
export type { PageProps } from './Page/Page';
export type { PageHeaderProps } from './Page/PageHeader';
export type { PageContentProps } from './Page/PageContent';
export { usePageFocus } from './Page/usePageFocus';

export { Panel } from './Panel/Panel';
export type { PanelProps } from './Panel/Panel';

export { Pagination } from './Pagination/Pagination';
export type { PaginationProps } from './Pagination/Pagination';

export { Popover } from './Popover/Popover';
export type { PopoverProps } from './Popover/Popover';
export type { PopoverTriggerProps } from './Popover/PopoverTrigger';
export type { PopoverContentProps } from './Popover/PopoverContent';
export type { PopoverSearchProps } from './Popover/PopoverSearch';

export { ProgressCircle } from './ProgressCircle/ProgressCircle';
export type { ProgressCircleProps } from './ProgressCircle/ProgressCircle';

/** @internal */
export { HeadingContext } from 'react-aria-components/Heading';
/** @internal */
export { TextContext } from 'react-aria-components/Text';
/** @internal */
export { Provider } from 'react-aria-components/slots';
// Re-exported from react-aria-components (NOT `@react-aria/i18n`) so the
// provider writes the same `I18nContext` instance that RAC-based components
// read. The `@react-aria/*` shell packages resolve `react-aria` via caret
// ranges while RAC pins it exactly, so a consumer's lockfile can install two
// `react-aria` copies — a provider from `@react-aria/i18n` would then set a
// context RAC never reads and the locale would be silently ignored. Same
// failure class as DSTSUP-261; see DST-1505. `useLocale` reads that same
// context, for locale-aware helpers such as `isWeekend(date, locale)`.
export { I18nProvider, useLocale } from 'react-aria-components';
export { useTheme, ThemeProvider } from '@marigold/system';
export { MarigoldProvider } from './Provider/MarigoldProvider';
export type { MarigoldProviderProps } from './Provider/MarigoldProvider';
export { OverlayContainerProvider } from './Provider/OverlayContainerProvider';
export type { OverlayContainerProps } from './Provider/OverlayContainerProvider';

export { RadioGroup } from './Radio/RadioGroup';
export type { RadioGroupProps } from './Radio/RadioGroup';

export { Radio } from './Radio/Radio';
export type { RadioProps } from './Radio/Radio';

export { RangeCalendar } from './RangeCalendar/RangeCalendar';
export type { RangeCalendarProps } from './RangeCalendar/RangeCalendar';

export { RouterProvider } from './RouterProvider/RouterProvider';

export { Scrollable } from './Scrollable/Scrollable';
export type { ScrollableProps } from './Scrollable/Scrollable';

export { SearchField } from './SearchField/SearchField';
export type { SearchFieldProps } from './SearchField/SearchField';

export { SectionMessage } from './SectionMessage/SectionMessage';
export type { SectionMessageProps } from './SectionMessage/SectionMessage';

export { Select } from './Select/Select';
export type { SelectProps } from './Select/Select';

export { SelectList } from './SelectList/SelectList';
export type { SelectListProps } from './SelectList/SelectList';
export { Slider } from './Slider/Slider';
export type { SliderProps } from './Slider/Slider';

export { Split } from './Split/Split';

export { Stack } from './Stack/Stack';
export type { StackProps } from './Stack/Stack';

export { Stepper } from './Stepper/Stepper';
export type { StepperProps } from './Stepper/Stepper';
export type { StepperItemProps } from './Stepper/StepperItem';

export { Switch } from './Switch/Switch';
export type { SwitchProps } from './Switch/Switch';

export { Table } from './Table/Table';
export type {
  TableProps,
  TableHeaderProps,
  TableColumnProps,
  TableBodyProps,
  TableRowProps,
  TableCellProps,
  TableEditableCellProps,
  TableFooterProps,
  TableDropIndicatorProps,
  TableDragPreviewProps,
} from './Table/Table';

export { Skeleton } from './Skeleton/Skeleton';
export type { SkeletonProps } from './Skeleton/Skeleton';
export { Sidebar } from './Sidebar/Sidebar';
export type { SidebarProps } from './Sidebar/Sidebar';
export type { SidebarProviderProps } from './Sidebar/Context';
export type { SidebarNavProps } from './Sidebar/SidebarNav';
export type { SidebarItemProps } from './Sidebar/SidebarItem';
export type { SidebarRailProps } from './Sidebar/SidebarRail';
export type { SidebarRailItemProps } from './Sidebar/SidebarRailItem';

export { Tabs } from './Tabs/Tabs';
export type { TabsProps } from './Tabs/Tabs';

export { Tag } from './TagGroup/Tag';
export type { TagProps } from './TagGroup/Tag';

export { TagField } from './TagField/TagField';
export type { TagFieldProps } from './TagField/TagField';

export { TagGroup } from './TagGroup/TagGroup';
export type { TagGroupProps } from './TagGroup/TagGroup';

export { Text } from './Text/Text';
export type { TextProps } from './Text/Text';

export { TextValue } from './TextValue/TextValue';
export type { TextValueProps } from './TextValue/TextValue';

export { TextArea } from './TextArea/TextArea';
export type { TextAreaProps } from './TextArea/TextArea';

export { TextField } from './TextField/TextField';
export type { TextFieldProps } from './TextField/TextField';

export { Tiles } from './Tiles/Tiles';
export type { TilesProps } from './Tiles/Tiles';

export { TimeField } from './TimeField/TimeField';
export type { TimeFieldProps } from './TimeField/TimeField';

export { Title } from './Title/Title';
export type { TitleProps } from './Title/Title';

export type { ToastContentProps } from './Toast/Toast';

export { Toast } from './Toast/Toast';
export type { ToastProps } from './Toast/Toast';

export { ToastProvider } from './Toast/ToastProvider';
export type { ToastProviderProps } from './Toast/ToastProvider';

export { useToast } from './Toast/ToastQueue';

export { TopNavigation } from './TopNavigation/TopNavigation';
export type { TopNavigationProps } from './TopNavigation/TopNavigation';

export { Tooltip } from './Tooltip/Tooltip';
export type { TooltipProps } from './Tooltip/Tooltip';

export { VisuallyHidden } from './VisuallyHidden/VisuallyHidden';

export { Loader } from './Loader/Loader';
export type { LoaderProps, LoaderVisualType } from './Loader/Loader';

export { ToggleButton } from './ToggleButton/ToggleButton';
export type { ToggleButtonProps } from './ToggleButton/ToggleButton';

export { ToggleButtonGroup } from './ToggleButton/ToggleButtonGroup';
export type { ToggleButtonGroupProps } from './ToggleButton/ToggleButtonGroup';

export { SegmentedControl } from './SegmentedControl/SegmentedControl';
export type { SegmentedControlProps } from './SegmentedControl/SegmentedControl';

export { SegmentedControlOption } from './SegmentedControl/SegmentedControl';
export type { SegmentedControlOptionProps } from './SegmentedControl/SegmentedControl';

/** @internal */
export { Tray } from './Tray/Tray';
export type { TrayProps } from './Tray/Tray';

// Utility exports
export * from './utils/form.utils';
