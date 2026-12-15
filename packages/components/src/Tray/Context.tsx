import type { RefCallback } from 'react';
import { createContext, use } from 'react';

export interface TrayContextProps {
  classNames: {
    container: string;
    header: string;
    title: string;
    description: string;
    content: string;
    actions: string;
    closeButton?: string;
  };
  titleId?: string;
  hasTitle?: boolean;
  titleSlotRef?: RefCallback<Element>;
}

export const TrayContext = createContext<TrayContextProps>(
  null as unknown as TrayContextProps
);

export const useTrayContext = () => use(TrayContext);
