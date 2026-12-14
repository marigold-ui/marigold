import { render as rtlRender, screen } from '@testing-library/react';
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

test('allows several values for one label', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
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
  expect(error).not.toHaveBeenCalled();
  error.mockRestore();
});

describe('guards', () => {
  let error: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    error = vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => error.mockRestore());

  test('parts throw outside their parent', () => {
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
  ])('warns about %s', (_, item, message) => {
    render(<DataList>{item}</DataList>);

    expect(error).toHaveBeenCalledWith(expect.stringContaining(message));
  });
});

test('warns when the total is not the last item', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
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

  expect(error).toHaveBeenCalledWith(
    expect.stringContaining('variant="total" belongs on the last item')
  );
  error.mockRestore();
});
