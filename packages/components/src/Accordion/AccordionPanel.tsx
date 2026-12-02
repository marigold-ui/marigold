import { ReactNode } from 'react';
import { DisclosurePanel } from 'react-aria-components/Disclosure';
import { cn } from '@marigold/system';
import { useAccordionContext } from './AccordionContext';

export interface AccordionPanelProps {
  children?: ReactNode;
}

export const AccordionPanel = ({ children }: AccordionPanelProps) => {
  const { classNames, hasSpace } = useAccordionContext();
  return (
    <DisclosurePanel className={classNames.panel}>
      <div
        className={cn(
          classNames.content,
          // Only with `space`, so default content keeps its block flow
          // (collapsing margins, inline children).
          hasSpace && 'flex flex-col gap-y-(--accordion-gap)'
        )}
      >
        {children}
      </div>
    </DisclosurePanel>
  );
};
