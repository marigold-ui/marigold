import { ThemeComponent, cva } from '@marigold/system';

export const IconButton: ThemeComponent<'IconButton'> = cva({
  variants: {
    variant: {
      navigation:
        'ui-button-base text-sm hover:ui-state-hover-ghost disabled:ui-state-disabled-ghost pending:ui-state-disabled-ghost h-control py-2 px-2.5',
    },
  },
});
