import type { ReactNode } from 'react';
import { cn } from '@marigold/system';
import { useCardContext } from './CardContext';

export interface CardContentProps {
  /** Main content of the card, such as descriptive text or form elements. */
  children?: ReactNode;
  /**
   * Render the content edge-to-edge horizontally, skipping the Card's horizontal
   * padding. Useful for tables or media that should span the full width.
   * @default false
   */
  bleed?: boolean;
}

export const CardContent = ({ children, bleed }: CardContentProps) => {
  const { classNames } = useCardContext();
  return (
    <div
      className={cn(
        // `--bleed-px` lets edge-aware children (Table, Accordion) realign with
        // the Card title while their dividers reach the border. Same contract as
        // Panel.Content, including the non-bled reset.
        bleed
          ? '[--bleed-px:var(--card-px)] [--content-px:0px]'
          : 'px-(--card-px) [--bleed-px:initial] [--content-px:var(--card-px)]',
        'ui-content-divider',
        classNames.content
      )}
    >
      {children}
    </div>
  );
};
