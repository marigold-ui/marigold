import type { RefObject } from 'react';
import { useEffect } from 'react';
import type { DataListItemProps } from './DataListItem';

/**
 * Checks the rendered pair, since the type system cannot see which components
 * a `ReactNode` holds. Reads the DOM so wrapped or conditional parts count as
 * what they render.
 */
const checkPair = (el: HTMLElement) => {
  const tags = Array.from(el.children, child => child.tagName);
  const problems: string[] = [];
  const hasLooseText = Array.from(el.childNodes).some(
    node => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()
  );

  if (hasLooseText || tags.some(tag => tag !== 'DT' && tag !== 'DD')) {
    problems.push(
      'it holds content other than <DataList.Label> and <DataList.Value>. Put that content inside the value'
    );
  }
  const labels = tags.filter(tag => tag === 'DT').length;
  if (labels === 0) problems.push('it has no <DataList.Label>');
  if (labels > 1) problems.push('it has more than one <DataList.Label>');
  if (!tags.includes('DD')) problems.push('it has no <DataList.Value>');
  if (labels === 1 && tags[0] !== 'DT') {
    problems.push('<DataList.Label> must come before <DataList.Value>');
  }

  return problems;
};

/**
 * How long an item has to stay unchanged before the development check runs.
 * Longer than React holds back a resolved Suspense boundary (about 300ms), so a
 * lazy part that loads quickly is not reported, short enough to warn while you
 * work.
 */
const CHECK_DELAY = 500;

/**
 * Warns in development about an item that is not one label followed by its
 * values, and about a total that is not the last item. `useDevWarning` takes a
 * condition known at render, while this one is read from the DOM and checked
 * again when the DOM changes.
 */
// A function declaration that is empty in production, so bundlers drop the
// call and the messages. See `useDevWarning`.
export function useItemCheck(
  ref: RefObject<HTMLElement | null>,
  variant: DataListItemProps['variant']
) {
  if (process.env.NODE_ENV === 'production') {
    return;
  }

  // The condition is a build-time constant, so the hook order never changes
  // within a build.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Each distinct problem is logged once per mounted item.
    const logged = new Set<string>();
    const report = (message: string) => {
      if (logged.has(message)) return;
      logged.add(message);
      console.warn(message, el);
    };

    const check = () => {
      // Assistive technology never reaches these.
      if (el.closest('[aria-hidden="true"], [inert]')) return;

      const problems = checkPair(el);
      if (problems.length) {
        report(
          `[DataList.Item] ${problems.join('; ')}. Screen readers announce a ` +
            'label with its value only when each item is one label followed by its values.'
        );
      }
      if (variant === 'total' && el.nextElementSibling) {
        report(
          '[DataList.Item] variant="total" belongs on the last item of the list, ' +
            'because it reads as the result of the items above it.'
        );
      }
    };

    // Check once the item has settled, and again whenever its children or its
    // siblings change, so parts that render later (lazy, conditional, toggled
    // by their own state) are judged by what ends up in the DOM.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(check, CHECK_DELAY);
    };
    schedule();

    const observer = new MutationObserver(schedule);
    observer.observe(el, { childList: true });
    if (el.parentElement) {
      observer.observe(el.parentElement, { childList: true });
    }

    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [ref, variant]);
}
