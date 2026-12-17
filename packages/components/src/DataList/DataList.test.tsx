import { render as rtlRender, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense, lazy, memo, useState } from 'react';
import type { ReactNode } from 'react';
import { theme } from '@marigold/theme-rui';
import { MarigoldProvider } from '../Provider/MarigoldProvider';
import { DataList } from './DataList';
import { Basic, Overview } from './DataList.stories';

// Guard tests need hand-built, deliberately broken trees, which no story renders.
const render = (ui: ReactNode) =>
  rtlRender(ui, {
    wrapper: ({ children }) => (
      <MarigoldProvider theme={theme}>{children}</MarigoldProvider>
    ),
  });

// The item checks itself once it has stayed unchanged for a moment (500ms).
const settle = () => new Promise(resolve => setTimeout(resolve, 700));

test('renders dl, dt and dd', () => {
  render(<Basic.Component />);

  const list = screen.getByLabelText('Subscription');
  expect(list.tagName).toBe('DL');
  expect(list.dataset.orientation).toBe('horizontal');
  expect(screen.getByText('Plan').tagName).toBe('DT');
  expect(screen.getByText('Pro, yearly').tagName).toBe('DD');
});

test('sets the value alignment only on horizontal lists', () => {
  const { unmount } = render(<Basic.Component />);
  expect(screen.getByText('Pro, yearly').dataset.alignValue).toBe('right');
  unmount();

  render(<Overview.Component />);
  expect(screen.getByText('19:00').dataset.alignValue).toBeUndefined();
  expect(screen.getByLabelText('Overview').dataset.orientation).toBe(
    'vertical'
  );
});

test('allows several values for one label', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  render(
    <DataList aria-label="Contacts">
      <DataList.Item>
        <DataList.Label>Phone</DataList.Label>
        <DataList.Value>+49 761 000</DataList.Value>
        <DataList.Value>+49 761 001</DataList.Value>
      </DataList.Item>
    </DataList>
  );

  expect(screen.getAllByRole('definition')).toHaveLength(2);
  await settle();
  expect(warn).not.toHaveBeenCalled();
  warn.mockRestore();
});

describe('guards', () => {
  let warn: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => warn.mockRestore());

  test('parts throw outside their parent', () => {
    // React logs every error it catches.
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<DataList.Item>x</DataList.Item>)).toThrow(
      '<DataList.Item> must be used within a <DataList>.'
    );
    expect(() =>
      render(
        <DataList>
          <DataList.Label>x</DataList.Label>
        </DataList>
      )
    ).toThrow('<DataList.Label> must be used within a <DataList.Item>.');
    expect(() =>
      render(
        <DataList>
          <DataList.Value>x</DataList.Value>
        </DataList>
      )
    ).toThrow('<DataList.Value> must be used within a <DataList.Item>.');
    error.mockRestore();
  });

  test.each([
    [
      'a missing label',
      <DataList.Item key="a">
        <DataList.Value>x</DataList.Value>
      </DataList.Item>,
      'it has no <DataList.Label>',
    ],
    [
      'a missing value',
      <DataList.Item key="b">
        <DataList.Label>x</DataList.Label>
      </DataList.Item>,
      'it has no <DataList.Value>',
    ],
    [
      'two labels',
      <DataList.Item key="c">
        <DataList.Label>x</DataList.Label>
        <DataList.Label>y</DataList.Label>
        <DataList.Value>z</DataList.Value>
      </DataList.Item>,
      'more than one <DataList.Label>',
    ],
    [
      'the wrong order',
      <DataList.Item key="d">
        <DataList.Value>x</DataList.Value>
        <DataList.Label>y</DataList.Label>
      </DataList.Item>,
      'must come before',
    ],
    [
      'foreign content',
      <DataList.Item key="e">
        <DataList.Label>x</DataList.Label>
        <DataList.Value>y</DataList.Value>
        <span>z</span>
      </DataList.Item>,
      'content other than',
    ],
    [
      'loose text',
      <DataList.Item key="f">
        text
        <DataList.Label>x</DataList.Label>
        <DataList.Value>y</DataList.Value>
      </DataList.Item>,
      'content other than',
    ],
  ])('warns about %s', async (_, item, message) => {
    render(<DataList>{item}</DataList>);

    await vi.waitFor(() =>
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining(message),
        expect.any(HTMLElement)
      )
    );
  });

  test('skips an item that screen readers never reach', async () => {
    render(
      <div aria-hidden="true">
        <DataList>
          <DataList.Item>
            <DataList.Value>x</DataList.Value>
          </DataList.Item>
        </DataList>
      </div>
    );

    await settle();
    expect(warn).not.toHaveBeenCalled();
  });

  test('waits for a lazy value instead of warning', async () => {
    const LazyValue = lazy(
      () =>
        new Promise<{ default: () => ReactNode }>(resolve =>
          setTimeout(
            () =>
              resolve({ default: () => <DataList.Value>v</DataList.Value> }),
            50
          )
        )
    );
    render(
      <DataList>
        <DataList.Item>
          <DataList.Label>l</DataList.Label>
          <Suspense fallback={null}>
            <LazyValue />
          </Suspense>
        </DataList.Item>
      </DataList>
    );

    await screen.findByText('v');
    await settle();
    expect(warn).not.toHaveBeenCalled();
  });

  test('checks again when a part toggles itself', async () => {
    const ToggleValue = () => {
      const [shown, setShown] = useState(true);
      return shown ? (
        <DataList.Value>
          <button onClick={() => setShown(false)}>hide</button>
        </DataList.Value>
      ) : null;
    };
    render(
      <DataList>
        <DataList.Item>
          <DataList.Label>l</DataList.Label>
          <ToggleValue />
        </DataList.Item>
      </DataList>
    );
    await settle();
    expect(warn).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'hide' }));

    await vi.waitFor(() =>
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('it has no <DataList.Value>'),
        expect.any(HTMLElement)
      )
    );
  });

  test('logs a problem once, however often the item re-renders', async () => {
    const { rerender } = render(
      <DataList>
        <DataList.Item>
          <DataList.Label>l</DataList.Label>
          {1}
        </DataList.Item>
      </DataList>
    );
    await settle();
    for (const n of [2, 3]) {
      rerender(
        <DataList>
          <DataList.Item>
            <DataList.Label>l</DataList.Label>
            {n}
          </DataList.Item>
        </DataList>
      );
    }
    await settle();

    expect(warn).toHaveBeenCalledTimes(1);
  });

  test('notices an item added after a memoised total', async () => {
    const Total = memo(() => (
      <DataList.Item variant="total">
        <DataList.Label>Payout</DataList.Label>
        <DataList.Value>€ 1,076.40</DataList.Value>
      </DataList.Item>
    ));
    const List = ({ extra }: { extra: boolean }) => (
      <DataList>
        <Total />
        {extra && (
          <DataList.Item>
            <DataList.Label>VAT</DataList.Label>
            <DataList.Value>€ 171.86</DataList.Value>
          </DataList.Item>
        )}
      </DataList>
    );
    const { rerender } = render(<List extra={false} />);
    await settle();
    expect(warn).not.toHaveBeenCalled();

    rerender(<List extra />);

    await vi.waitFor(() =>
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('variant="total" belongs on the last item'),
        expect.any(HTMLElement)
      )
    );
  });
});

test('warns when the total is not the last item', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  render(
    <DataList aria-label="Payout">
      <DataList.Item variant="total">
        <DataList.Label>Payout</DataList.Label>
        <DataList.Value>€ 1,076.40</DataList.Value>
      </DataList.Item>
      <DataList.Item>
        <DataList.Label>VAT</DataList.Label>
        <DataList.Value>€ 171.86</DataList.Value>
      </DataList.Item>
    </DataList>
  );

  await vi.waitFor(() =>
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('variant="total" belongs on the last item'),
      expect.any(HTMLElement)
    )
  );
  warn.mockRestore();
});
