---
'@marigold/components': patch
---

fix(DST-2033): `SectionMessage` announces its title, description and content as separate phrases

An announced `SectionMessage` (every `variant="error"`, or any message with `announce`) read its parts as one string, so a screen reader heard "2 fields need your attentionCheck the fields marked in red". The title, description and each block of the content are now announced as separate phrases, with a period added where a part does not already end in punctuation. A line break inside a paragraph also starts a new phrase. Inline content stays in its sentence, so a `Link` that opens a new window is announced with its hint in place, and parts laid out in one row, such as an `Inline`, read as one phrase. Content marked `aria-hidden` is no longer announced. In test environments without stylesheets, such as jsdom, the items of an `Inline` are announced as separate phrases.
