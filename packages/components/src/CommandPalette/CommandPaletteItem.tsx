import { Children, type ReactNode, useRef } from 'react';
import { useCollator } from '@react-aria/i18n';
import { useClassNames } from '@marigold/system';
import {
  MenuItemCore,
  type MenuItemProps,
  getItemText,
} from '../Menu/MenuItem';
import { useDevWarning } from '../utils/useDevWarning';
import { useCommandPalette } from './Context';
import { FirstRowRule } from './useActiveRow';

// Props
// ---------------
export interface CommandPaletteItemProps extends Omit<MenuItemProps, 'id'> {
  /**
   * Unique id of the row. The palette passes it to `onAction`, and needs it
   * to keep the first row active. Only `CommandPalette.Item` rows do that, so
   * build every row of the palette with it.
   */
  id: NonNullable<MenuItemProps['id']>;
}

// Helpers
// ---------------
// First range of `text` that the default filter would match: the same
// locale-aware, accent- and case-insensitive comparison (so "cafe" marks
// "café"). Assumes the matched range is as long as the query, which holds for
// precomposed text.
const findMatch = (text: string, query: string, collator: Intl.Collator) => {
  for (let i = 0; i + query.length <= text.length; i++) {
    if (collator.compare(text.slice(i, i + query.length), query) === 0) {
      return [i, i + query.length] as const;
    }
  }
  return null;
};

interface HighlightProps {
  text: string;
  query: string;
  collator: Intl.Collator;
  className?: string;
}

const Highlight = ({ text, query, collator, className }: HighlightProps) => {
  const match = findMatch(text, query, collator);
  if (!match) return text;

  const [start, end] = match;
  return (
    <>
      {text.slice(0, start)}
      <mark className={className}>{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  );
};

// Component
// ---------------
// Shares the menu item's behaviour, not its styles: the palette's rows are
// larger than a menu's. On top it marks the part of the label that matched
// the query.
export const CommandPaletteItem = ({
  variant,
  size,
  children,
  textValue,
  ...props
}: CommandPaletteItemProps) => {
  const { query: term, filter } = useCommandPalette();
  const rowRef = useRef<HTMLDivElement>(null);
  const collator = useCollator({ usage: 'search', sensitivity: 'base' });
  const classNames = useClassNames({
    component: 'CommandPalette',
    variant,
    size,
  });

  // Derived here as well, to warn about rows that can never match.
  const text = textValue ?? getItemText(children);
  useDevWarning(
    text === undefined,
    '[CommandPalette.Item] Has no `textValue`, so it can never match a ' +
      'search query. Pass `textValue` when the children are not plain text.'
  );

  // Only the default filter has a known matching rule to highlight.
  const query = filter === undefined ? term.trim() : '';
  // Every label passes through here, plain text and `<TextValue>` alike. Its
  // text goes in a span of its own, which the theme lets truncate while
  // elements next to it, like a Badge, keep their width. The span also keeps
  // a match inline: as a flex item, a bare <mark> would be read as a word of
  // its own.
  const renderLabel = (label: ReactNode) =>
    Children.map(label, part =>
      typeof part === 'string' || typeof part === 'number' ? (
        <span data-text="">
          {query ? (
            <Highlight
              text={String(part)}
              query={query}
              collator={collator}
              className={classNames.match}
            />
          ) : (
            part
          )}
        </span>
      ) : (
        part
      )
    );

  return (
    <MenuItemCore
      {...props}
      ref={rowRef}
      variant={variant}
      textValue={text}
      classNames={classNames}
      renderLabel={renderLabel}
    >
      {/* A list, not a fragment: the item looks into it for plain text to
          wrap as the label. */}
      {renderProps => [
        ...Children.toArray(
          typeof children === 'function' ? children(renderProps) : children
        ),
        <FirstRowRule key="first-row-rule" id={props.id} rowRef={rowRef} />,
      ]}
    </MenuItemCore>
  );
};
