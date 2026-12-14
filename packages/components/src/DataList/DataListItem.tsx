import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { DataListItemContext, useDataList, useDataListItem } from './Context';

// Item
// ---------------
export interface DataListItemProps {
  /**
   * One `<DataList.Label>` followed by one or more `<DataList.Value>`.
   */
  children?: ReactNode;
  /**
   * `total` sets the item apart as the result of the items above it, for
   * example the sum of a breakdown. Use it once, on the last item.
   */
  variant?: 'total';
}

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

export const DataListItem = ({ children, variant }: DataListItemProps) => {
  const { classNames, orientation } = useDataList('DataList.Item');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (process.env.NODE_ENV === 'production' || !el) return;

    // Each distinct problem is logged once per mounted item.
    const logged = new Set<string>();
    const report = (message: string) => {
      if (logged.has(message)) return;
      logged.add(message);
      console.error(message);
    };

    const check = () => {
      const problems = checkPair(el);
      if (problems.length) {
        report(
          `<DataList.Item>: ${problems.join('; ')}. Screen readers announce a ` +
            'label with its value only when each item is one label followed by its values.'
        );
      }
      if (variant === 'total' && el.nextElementSibling) {
        report(
          '<DataList.Item>: variant="total" belongs on the last item of the list, ' +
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
  }, [variant]);

  return (
    <DataListItemContext value={true}>
      <div
        ref={ref}
        className={classNames.item}
        data-orientation={orientation}
        data-variant={variant}
      >
        {children}
      </div>
    </DataListItemContext>
  );
};

// Label
// ---------------
export interface DataListLabelProps {
  /**
   * The label. Any inline content works, for example a colour marker before
   * the text. Headings are not allowed here.
   */
  children?: ReactNode;
}

export const DataListLabel = ({ children }: DataListLabelProps) => {
  const { classNames } = useDataListItem('DataList.Label');

  return <dt className={classNames.label}>{children}</dt>;
};

// Value
// ---------------
export interface DataListValueProps {
  /**
   * The value. Text, numbers, a `<Badge>`, a `<Link>` or anything else that
   * reads as the answer to the label.
   */
  children?: ReactNode;
}

export const DataListValue = ({ children }: DataListValueProps) => {
  const { classNames, orientation, alignValue } =
    useDataListItem('DataList.Value');

  return (
    <dd
      className={classNames.value}
      data-align-value={orientation === 'horizontal' ? alignValue : undefined}
    >
      {children}
    </dd>
  );
};
