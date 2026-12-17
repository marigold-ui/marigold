import { ReactNode } from 'react';
import { DisclosurePanel } from 'react-aria-components/Disclosure';
import { cn } from '@marigold/system';
import { useAccordionContext } from './AccordionContext';

export interface AccordionPanelProps {
  children?: ReactNode;
}

export const AccordionPanel = ({ children }: AccordionPanelProps) => {
  const { classNames } = useAccordionContext();
  return (
    <DisclosurePanel className={classNames.panel}>
      <div
        className={cn(
          // `--accordion-display` is `flex` only with `space` (see Accordion).
          // `flex-col` and the gap do nothing on a block.
          '[display:var(--accordion-display)] flex-col gap-y-(--accordion-gap)',
          classNames.content
        )}
      >
        {children}
      </div>
    </DisclosurePanel>
  );
};
