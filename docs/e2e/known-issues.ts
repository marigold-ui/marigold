interface KnownIssue {
  name: string;
  /** The axe rule that reports it. */
  rule: string;
  /** Matches the reported element, and nothing else on the page. */
  selector: string;
  /** The route as in the folder, e.g. `/examples/users/[id]`. */
  routes: string[];
}

/**
 * Accessibility findings that come from a component or the theme and are not
 * fixed yet. An entry that no longer occurs fails the test, so this list can
 * only hold open problems.
 */
export const knownIssues: KnownIssue[] = [
  {
    // On small screens the trigger of a ComboBox or Autocomplete is named
    // "Show suggestions" plus the label. The selected value is missing (DST-2078).
    name: 'combobox trigger without its value',
    rule: 'label-content-name-mismatch',
    selector: 'button[aria-label="Show suggestions"]',
    routes: [
      '/examples/event-form',
      '/examples/general',
      '/examples/inventory',
    ],
  },
  {
    // The description is the trigger's `aria-describedby`, not part of its
    // name, so that the heading around it stays short (DST-2054).
    name: 'Panel.CollapsibleHeader description outside the name',
    rule: 'label-content-name-mismatch',
    selector: '[data-collapsible] button[slot="trigger"]',
    routes: ['/examples/event-form', '/examples/settings-form'],
  },
  {
    // 4.13:1 instead of 4.5:1, red text on the tint of the destructive Panel
    // (DST-2080).
    name: 'destructive-ghost Button on a destructive Panel',
    rule: 'color-contrast',
    selector: 'button.text-destructive-accent',
    routes: ['/examples/settings-form'],
  },
];
