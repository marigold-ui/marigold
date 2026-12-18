import { type ThemeComponent, cva } from '@marigold/system';

// A cropped box for one image. Size and aspect come from the container (or
// the image itself when standalone); the image fills it and keeps its ratio.
export const Media: ThemeComponent<'Media'> = cva({
  base: [
    'block overflow-hidden rounded-sm',
    '[&>img]:block [&>img]:size-full [&>img]:object-cover',
    // Bleed: a container sets these to its padding. Unset, the margins are
    // invalid and fall back to 0, so `bleed` does nothing on its own.
    'data-bleed:-mx-(--media-bleed-x) data-bleed:-mt-(--media-bleed-y)',
  ],
});
