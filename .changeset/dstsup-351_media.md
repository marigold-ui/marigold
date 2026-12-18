---
'@marigold/components': minor
'@marigold/docs': minor
'@marigold/system': minor
'@marigold/theme-rui': minor
---

feat(DSTSUP-351): add `<Media>`, a role primitive for an image or other visual

`<Media>` holds one image and crops it to fill its box. Like `<TextValue>` and `<Description>`, it takes its size and position from the component it sits in, so the same `<Media>` works wherever an image goes. Set `bleed` to run the image to the edges of a component that supports it instead of keeping its padding. On its own, `bleed` does nothing.
