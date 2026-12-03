import {
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { HeadingContext } from 'react-aria-components/Heading';
import { TextContext } from 'react-aria-components/Text';
import { Provider } from 'react-aria-components/slots';
import { useLocalizedStringFormatter } from '@react-aria/i18n';
import { announce } from '@react-aria/live-announcer';
import { useEffectEvent } from '@react-aria/utils';
import { cn, useClassNames } from '@marigold/system';
import { ButtonContext, RESET_BUTTON_CONTEXT } from '../Button/Context';
import { CloseButton } from '../CloseButton/CloseButton';
import { CircleAlert } from '../icons/CircleAlert';
import { CircleCheck } from '../icons/CircleCheck';
import { Info } from '../icons/Info';
import { TriangleAlert } from '../icons/TriangleAlert';
import { intlMessages } from '../intl/messages';
import { useSlot } from '../utils/useSlot';
import { SectionMessageContext } from './Context';
import { SectionMessageContent } from './SectionMessageContent';
import { SectionMessageDescription } from './SectionMessageDescription';
import { SectionMessageTitle } from './SectionMessageTitle';

// Icons
// ---------------
const icons = {
  success: CircleCheck,
  info: Info,
  warning: CircleAlert,
  error: TriangleAlert,
} as const;

// Helpers
// ---------------
// Any punctuation, in any script, already closes a phrase.
const ENDS_IN_PUNCTUATION = /\p{P}$/u;

// A phrase boundary is a block in normal flow. Inline, out-of-flow (visually
// hidden) and row flex items continue the phrase, unlike with `innerText`.
// Row flex items are separated by a gap, not by spaces, so they get a space.
const boundaryOf = (el: Element): 'phrase' | 'word' | 'none' => {
  if (el.tagName === 'BR') return 'phrase';
  const style = getComputedStyle(el);
  if (style.display.startsWith('inline') || style.display === 'contents')
    return 'none';
  if (style.position === 'absolute' || style.position === 'fixed')
    return 'none';
  const parent = el.parentElement && getComputedStyle(el.parentElement);
  return parent?.display.endsWith('flex') && parent.flexDirection === 'row'
    ? 'word'
    : 'phrase';
};

const isHidden = (el: Element) =>
  el.getAttribute('aria-hidden') === 'true' ||
  getComputedStyle(el).display === 'none';

const collectPhrases = (node: Node, phrases: string[]) => {
  node.childNodes.forEach(child => {
    if (child.nodeType === Node.TEXT_NODE) {
      phrases[phrases.length - 1] += child.textContent ?? '';
      return;
    }
    if (!(child instanceof Element) || isHidden(child)) return;
    const boundary = boundaryOf(child);
    if (boundary === 'phrase') phrases.push('');
    if (boundary === 'word') phrases[phrases.length - 1] += ' ';
    collectPhrases(child, phrases);
    if (boundary === 'phrase') phrases.push('');
    if (boundary === 'word') phrases[phrases.length - 1] += ' ';
  });
};

const toAnnouncement = (root: Element) => {
  const phrases = [''];
  collectPhrases(root, phrases);
  return phrases
    .map(phrase => phrase.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .map((phrase, i, all) =>
      i < all.length - 1 && !ENDS_IN_PUNCTUATION.test(phrase)
        ? `${phrase}.`
        : phrase
    )
    .join(' ');
};

// Props
// ---------------
export interface SectionMessageProps {
  /**
   * Sets the tone of the message, which decides its icon and color: `info`,
   * `success`, `warning` or `error`.
   * @default 'info'
   */
  variant?: keyof typeof icons;
  /**
   * Size of the component. Which values exist is defined by the theme and listed
   * in the "Appearance" section of the component's documentation.
   */
  size?: string;
  /**
   * Children of the component.
   */
  children?: ReactNode;
  /**
   * Adds a close button, makes the section message dismissable.
   */
  closeButton?: boolean;
  /**
   * Whether the message is open/visible (controlled). Pass `false` to hide the message.
   */
  open?: boolean;
  /**
   * Whether the message is open/visible by default (uncontrolled).
   * @default true
   */
  defaultOpen?: boolean;
  /**
   * Handler that is called when the user dismisses the message. Called with `false`.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Announce the message to assistive technology when it appears.
   * Fires on mount and whenever controlled visibility (`open`) transitions
   * from hidden to visible. Priority is `assertive` for `variant="error"` and
   * `polite` for all other variants. To re-announce the same message without a
   * visibility change, remount the component with a changing `key`.
   * @default true for `variant="error"`, false otherwise.
   */
  announce?: boolean;
  /**
   * Heading level of the `<SectionMessage.Title>` (h2–h6). Adjust it so the
   * title fits into the surrounding document outline.
   * @default 3
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

// Component
// ---------------
export const SectionMessage = ({
  variant = 'info',
  size,
  children,
  closeButton,
  open,
  defaultOpen = true,
  onOpenChange,
  announce: announceProp,
  headingLevel = 3,
  ...props
}: SectionMessageProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stringFormatter = useLocalizedStringFormatter(intlMessages);
  const classNames = useClassNames({
    component: 'SectionMessage',
    variant,
    size,
  });
  const Icon = icons[variant];

  const titleId = useId();
  const [titleSlotRef, hasTitle] = useSlot(false);

  const headingProps = useMemo(
    () => ({
      slots: {
        title: {
          className: cn('[grid-area:title]', classNames.title),
          level: headingLevel,
          id: titleId,
          ref: titleSlotRef,
        },
      },
    }),
    [classNames.title, headingLevel, titleId, titleSlotRef]
  );

  const textProps = useMemo(
    () => ({
      slots: {
        description: {
          className: cn('[grid-area:description]', classNames.description),
          elementType: 'p' as const,
        },
      },
    }),
    [classNames.description]
  );

  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;

  // Reads the latest `announce`, `variant` and content without being an
  // effect dependency, so changing them while open does not re-announce.
  const announceContent = useEffectEvent(() => {
    const shouldAnnounce = announceProp ?? variant === 'error';
    if (!shouldAnnounce) return;
    const el = containerRef.current;
    const text = el ? toAnnouncement(el) : '';
    if (!text) return;
    const priority = variant === 'error' ? 'assertive' : 'polite';
    announce(text, priority);
  });

  // Re-announce on each hidden -> visible transition. Same-content re-announce
  // without a visibility change still needs a `key` remount.
  useEffect(() => {
    if (isOpen) announceContent();
  }, [isOpen]);

  const handleClose = () => {
    if (open === undefined) {
      setInternalOpen(false);
    }
    onOpenChange?.(false);
  };

  if (!isOpen) return null;

  return (
    <SectionMessageContext value={{ classNames }}>
      <Provider
        values={[
          [HeadingContext, headingProps],
          [TextContext, textProps],
          // Scope action buttons placed in `.Content` to a clean baseline so
          // they never inherit a surrounding container's button cascade (e.g. a
          // `Panel.Header` ghost/small). No variant or positioning is imposed.
          [ButtonContext, RESET_BUTTON_CONTEXT],
        ]}
      >
        {/* `role="group"` permits naming via `aria-labelledby` (prohibited
            on a bare `<div>`) without adding a landmark per message. */}
        <div
          {...props}
          ref={containerRef}
          role={hasTitle ? 'group' : undefined}
          aria-labelledby={hasTitle ? titleId : undefined}
          className={cn('grid auto-rows-min', classNames.container)}
        >
          <div className={cn('[grid-area:icon]', classNames.icon)}>
            {Icon && <Icon size="20" />}
          </div>
          {closeButton && (
            <CloseButton
              aria-label={stringFormatter.format('close')}
              className="ui-touch-hitbox ml-4 size-5 self-start [grid-area:close]"
              onPress={handleClose}
            />
          )}
          {children}
        </div>
      </Provider>
    </SectionMessageContext>
  );
};

SectionMessage.Title = SectionMessageTitle;
SectionMessage.Description = SectionMessageDescription;
SectionMessage.Content = SectionMessageContent;
