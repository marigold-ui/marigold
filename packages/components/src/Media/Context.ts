import { createContext } from 'react';
import type { ContextValue } from 'react-aria-components/slots';
import type { MediaProps } from './Media';

// A container publishes this to place `<Media>` inside it, usually just its
// theme slot class. To support `bleed`, the container sets `--media-bleed-x`
// and `--media-bleed-y` to its own padding: the Media theme turns those into
// negative margins. Plain object or `{ slots }`: `useContextProps` handles
// both, and `slot={null}` opts out.
export type MediaContextValue = MediaProps & { className?: string };

export const MediaContext =
  createContext<ContextValue<MediaContextValue, HTMLDivElement>>(null);
