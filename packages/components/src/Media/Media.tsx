import type { ReactNode, Ref } from 'react';
import { useContextProps } from 'react-aria-components/slots';
import { cn, useClassNames } from '@marigold/system';
import type { SlotProps } from '../types';
import { MediaContext, type MediaContextValue } from './Context';

export interface MediaProps extends SlotProps {
  /**
   * The visual, usually a single `<img>`. It fills the media box and is
   * cropped to fit.
   */
  children?: ReactNode;
  /**
   * Run the media to the edges of the surrounding container instead of
   * keeping its padding. Only has an effect inside a container that supports
   * it, such as a `<SelectList layout="grid">` option.
   * @default false
   */
  bleed?: boolean;
  /** Ref to the DOM element the component renders. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * A role primitive for an image or other visual. On its own it renders a
 * cropped box; inside a container (e.g. a grid `SelectList.Option`) it takes
 * its size and position from that container.
 */
const Media = ({ ref: refProp, ...inputProps }: MediaProps) => {
  const [merged, ref] = useContextProps(
    inputProps as MediaContextValue,
    refProp,
    MediaContext
  );
  // `useContextProps` keeps `slot` in the merged props: drop it so it doesn't
  // reach the DOM. The rest forwards DOM props a container may publish.
  const { children, bleed, className, slot: _slot, ...props } = merged;
  const classNames = useClassNames({ component: 'Media' });

  return (
    <div
      {...props}
      ref={ref}
      // The container's class comes last so it can override the theme.
      className={cn(classNames, className)}
      data-bleed={bleed || undefined}
    >
      {children}
    </div>
  );
};

export { Media };
