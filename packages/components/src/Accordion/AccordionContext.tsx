import { createContext, use } from 'react';
import type { ThemeComponent } from '@marigold/system';

export interface AccordionContext {
  classNames: {
    [Key in keyof ThemeComponent<'Accordion'>]: string;
  };
  stickyHeader: boolean;
  iconPosition: 'right' | 'left';
  /** Whether `space` is set, which turns the content into a gapped column. */
  hasSpace: boolean;
}

const Context = createContext<AccordionContext | null>(null);

export const AccordionProvider = Context.Provider;

export const useAccordionContext = () => {
  const ctx = use(Context);

  if (ctx === null) {
    throw Error(
      'You can only use "useAccordionContext" within the <Accordion> component.'
    );
  }

  return ctx;
};
