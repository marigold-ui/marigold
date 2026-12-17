import { vi } from 'vitest';
import { runDocs } from '../commands/docs.js';
import { runDoctor } from '../commands/doctor.js';
import { runExamples } from '../commands/examples.js';
import { runList } from '../commands/list.js';
import { runSearch } from '../commands/search.js';
import { main } from './marigold.js';

// Suppress the auto-invocation guard: when `process.argv[1]` is anything other
// than this module's file URL, the bottom of bin/marigold.ts does nothing on
// import. Vitest's argv never matches, so importing is safe.

const emitMock = vi.hoisted(() => vi.fn());

// Partial mock: only `emit` is stubbed, so the real `unresolvedArg`/`enumArg` clamps
// stay in the path and the args asserted below are the ones that would actually
// be sent.
vi.mock('../lib/telemetry.js', async importOriginal => ({
  ...(await importOriginal<typeof import('../lib/telemetry.js')>()),
  emit: emitMock,
}));

vi.mock('../commands/docs.js', () => ({
  runDocs: vi.fn(async () => ({
    output: 'docs output',
    cacheHit: false,
    slug: 'components/actions/button',
  })),
}));

vi.mock('../commands/list.js', () => ({
  runList: vi.fn(async () => ({ output: 'list output', cacheHit: false })),
}));

vi.mock('../commands/examples.js', () => ({
  runExamples: vi.fn(async () => ({
    output: 'examples output',
    cacheHit: false,
    slug: 'filter',
  })),
}));

vi.mock('../commands/search.js', () => ({
  runSearch: vi.fn(async () => ({ output: 'search output', cacheHit: false })),
}));

vi.mock('../commands/doctor.js', () => ({
  runDoctor: vi.fn(async () => ({ output: 'doctor output', hasErrors: false })),
}));

// Unlike the other commands, runValidate's `hasErrors` is what the bin layer
// maps onto the process exit code, so tests need to vary it per case rather
// than pin one return value here.
const runValidateMock = vi.hoisted(() =>
  vi.fn(async () => ({ output: 'validate output', hasErrors: false }))
);

vi.mock('../commands/validate.js', () => ({
  runValidate: runValidateMock,
}));

let stdoutSpy: ReturnType<typeof vi.spyOn>;
let stderrSpy: ReturnType<typeof vi.spyOn>;

// The default --format depends on whether stdout is a terminal, and how vitest
// is launched decides that. Pin it per test; piped (an agent) is the baseline.
const originalIsTTY = Object.getOwnPropertyDescriptor(process.stdout, 'isTTY');
const setTTY = (value: boolean) =>
  Object.defineProperty(process.stdout, 'isTTY', {
    value,
    configurable: true,
  });

beforeEach(() => {
  stdoutSpy = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
  stderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
  setTTY(false);
});

afterEach(() => {
  vi.clearAllMocks();
  stdoutSpy.mockRestore();
  stderrSpy.mockRestore();
  if (originalIsTTY) {
    Object.defineProperty(process.stdout, 'isTTY', originalIsTTY);
  } else {
    delete (process.stdout as { isTTY?: boolean }).isTTY;
  }
});

describe('main() — default --format', () => {
  const cases = [
    { argv: ['docs', 'Button'], run: runDocs },
    { argv: ['list'], run: runList },
    { argv: ['search', 'tag'], run: runSearch },
    { argv: ['examples', 'list'], run: runExamples },
  ];

  test.each(cases)(
    '$argv.0 defaults to json when stdout is piped',
    async ({ argv, run }) => {
      await main(argv);

      expect(run).toHaveBeenCalledWith(
        expect.objectContaining({ format: 'json' })
      );
      expect(emitMock.mock.calls[0][0]).toMatchObject({
        args: expect.objectContaining({ format: 'json' }),
      });
    }
  );

  test.each(cases)(
    '$argv.0 defaults to markdown in an interactive terminal',
    async ({ argv, run }) => {
      setTTY(true);

      await main(argv);

      expect(run).toHaveBeenCalledWith(
        expect.objectContaining({ format: 'markdown' })
      );
    }
  );

  test.each(cases)(
    '$argv.0 honors an explicit --format over the default',
    async ({ argv, run }) => {
      await main([...argv, '--format', 'plain']);

      expect(run).toHaveBeenCalledWith(
        expect.objectContaining({ format: 'plain' })
      );
    }
  );

  test.each(cases)(
    '$argv.0 clamps an invalid --format to `invalid` in telemetry',
    async ({ argv, run }) => {
      const code = await main([...argv, '--format', 'bogus']);

      expect(code).toBe(1);
      expect(run).not.toHaveBeenCalled();
      expect(emitMock.mock.calls[0][0]).toMatchObject({
        exitCode: 1,
        args: expect.objectContaining({ format: 'invalid' }),
      });
    }
  );
});

describe('main() — telemetry on validation failure', () => {
  // A failed run still reports which flags were supplied, but the rejected value
  // is clamped to 'invalid' rather than echoed back — telemetry must never carry
  // raw user input.
  test('emits exitCode 1 and clamps an empty --section', async () => {
    const code = await main(['docs', 'Button', '--section', ' ']);

    expect(code).toBe(1);
    expect(emitMock).toHaveBeenCalledTimes(1);

    const event = emitMock.mock.calls[0][0];
    expect(event).toMatchObject({
      command: 'docs',
      exitCode: 1,
      args: expect.objectContaining({
        component: 'unknown',
        section: 'invalid',
      }),
    });
  });

  test('reports a padded named section as that section', async () => {
    await main(['docs', 'Button', '--section', ' props ']);

    expect(runDocs).toHaveBeenCalledWith(
      expect.objectContaining({ section: 'props' })
    );
    expect(emitMock.mock.calls[0][0].args).toMatchObject({ section: 'props' });
  });

  // A heading name is free text, so it is reported by kind, never verbatim.
  test('passes a heading name to docs and reports it as "heading"', async () => {
    const code = await main(['docs', 'Table', '--section', 'Row selection']);

    expect(code).toBe(0);
    expect(runDocs).toHaveBeenCalledWith(
      expect.objectContaining({ section: 'Row selection' })
    );
    expect(emitMock.mock.calls[0][0].args).toMatchObject({
      section: 'heading',
    });
  });

  test('matches a named section in any case', async () => {
    await main(['docs', 'Button', '--section', 'Usage']);

    expect(runDocs).toHaveBeenCalledWith(
      expect.objectContaining({ section: 'usage' })
    );
    expect(emitMock.mock.calls[0][0].args).toMatchObject({ section: 'usage' });
  });

  // An agent retries from the heading list, so the error must reach stderr
  // with exit 1, and telemetry still records only the kind of section.
  test('exits 1 with the heading list when the heading is not on the page', async () => {
    vi.mocked(runDocs).mockRejectedValueOnce(
      new Error(
        'No heading "Pagination" on components/collection/table. Headings on this page: Usage, Selection.'
      )
    );

    const code = await main(['docs', 'Table', '--section', 'Pagination']);

    expect(code).toBe(1);
    expect(stderrSpy.mock.calls.flat().join('')).toContain(
      'Headings on this page: Usage, Selection.'
    );
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      exitCode: 1,
      args: expect.objectContaining({ section: 'heading' }),
    });
  });

  // Guards the identifier-free contract at the point of emit: no field in the
  // payload may single out a machine, user, or session.
  test('emits no identifying field', async () => {
    await main(['docs', 'Button']);

    const event = emitMock.mock.calls[0][0];
    expect(event).not.toHaveProperty('anonymousId');
    expect(Object.keys(event)).toEqual(
      expect.not.arrayContaining([
        'anonymousId',
        'userId',
        'sessionId',
        'machineId',
      ])
    );
  });

  // What was typed never reaches the wire, only what the manifest resolved it
  // to, so a project name or a path cannot ride along in a component slot.
  test('records the resolved slug rather than the input', async () => {
    await main(['docs', 'button']);

    expect(emitMock.mock.calls[0][0]).toMatchObject({
      args: expect.objectContaining({
        component: 'components/actions/button',
      }),
    });
  });

  test.each(['acme-checkout-v2', 'packages/components/src'])(
    'records %s as unknown when it resolves to nothing',
    async input => {
      vi.mocked(runDocs).mockRejectedValueOnce(
        new Error(`No component or page "${input}" found.`)
      );

      const code = await main(['docs', input]);

      expect(code).toBe(1);
      expect(emitMock.mock.calls[0][0]).toMatchObject({
        args: expect.objectContaining({ component: 'unknown' }),
      });
    }
  );

  test('emits exitCode 1 when the component positional is missing', async () => {
    const code = await main(['docs']);

    expect(code).toBe(1);
    expect(emitMock).toHaveBeenCalledTimes(1);
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'docs',
      exitCode: 1,
      args: expect.objectContaining({ component: '' }),
    });
  });

  test('emits exitCode 1 when telemetry subcommand is missing', async () => {
    const code = await main(['telemetry']);

    expect(code).toBe(1);
    expect(emitMock).toHaveBeenCalledTimes(1);
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'telemetry',
      exitCode: 1,
    });
  });

  test('does not emit telemetry for unknown commands', async () => {
    const code = await main(['nonsense']);

    expect(code).toBe(1);
    expect(emitMock).not.toHaveBeenCalled();
  });
});

describe('main() — unknown command', () => {
  test('suggests the nearest command for a typo', async () => {
    const code = await main(['serach']);

    expect(code).toBe(1);
    expect(stderrSpy.mock.calls.flat().join('')).toContain(
      'Did you mean "search"?'
    );
  });

  test('suggests regardless of case', async () => {
    await main(['DOCS']);

    expect(stderrSpy.mock.calls.flat().join('')).toContain(
      'Did you mean "docs"?'
    );
  });

  test('omits the suggestion when nothing is close', async () => {
    const code = await main(['xyzzy']);
    const stderr = stderrSpy.mock.calls.flat().join('');

    expect(code).toBe(1);
    expect(stderr).toContain('Unknown command: xyzzy');
    expect(stderr).not.toContain('Did you mean');
  });
});

describe('main() — examples command', () => {
  test('dispatches `examples list` and emits success telemetry', async () => {
    const code = await main(['examples', 'list']);

    expect(code).toBe(0);
    expect(emitMock).toHaveBeenCalledTimes(1);
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'examples',
      exitCode: 0,
      args: expect.objectContaining({ sub: 'list' }),
    });
  });

  test('dispatches `examples get <slug>` with the slug in telemetry', async () => {
    const code = await main(['examples', 'get', 'filter']);

    expect(code).toBe(0);
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'examples',
      exitCode: 0,
      args: expect.objectContaining({ sub: 'get', slug: 'filter' }),
    });
  });

  test('fails when the subcommand is missing', async () => {
    const code = await main(['examples']);

    expect(code).toBe(1);
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'examples',
      exitCode: 1,
    });
  });

  test('fails when the subcommand is invalid', async () => {
    const code = await main(['examples', 'bogus']);

    expect(code).toBe(1);
    expect(emitMock.mock.calls[0][0]).toMatchObject({ exitCode: 1 });
  });

  test('fails when `get` has no slug', async () => {
    const code = await main(['examples', 'get']);

    expect(code).toBe(1);
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'examples',
      exitCode: 1,
      args: expect.objectContaining({ sub: 'get' }),
    });
  });

  test('fails when `list` is given a trailing positional', async () => {
    const code = await main(['examples', 'list', 'filter']);

    expect(code).toBe(1);
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'examples',
      exitCode: 1,
      args: expect.objectContaining({ sub: 'list' }),
    });
  });

  test('fails when `get` is given an extra positional', async () => {
    const code = await main(['examples', 'get', 'filter', 'extra']);

    expect(code).toBe(1);
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'examples',
      exitCode: 1,
      args: expect.objectContaining({ sub: 'get', slug: 'unknown' }),
    });
  });

  test('records an example slug that resolves to nothing as unknown', async () => {
    vi.mocked(runExamples).mockRejectedValueOnce(
      new Error('No example "acme-checkout" found.')
    );

    const code = await main(['examples', 'get', 'acme-checkout']);

    expect(code).toBe(1);
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      args: expect.objectContaining({ sub: 'get', slug: 'unknown' }),
    });
  });
});

describe('main() — list command', () => {
  test('records the manifest spelling of a matched --category', async () => {
    vi.mocked(runList).mockResolvedValueOnce({
      output: 'list output',
      cacheHit: false,
      category: 'form',
    });

    await main(['list', '--category', 'Form']);

    expect(runList).toHaveBeenCalledWith(
      expect.objectContaining({ category: 'Form' })
    );
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'list',
      args: expect.objectContaining({ category: 'form' }),
    });
  });

  test('records an unmatched --category as unknown', async () => {
    await main(['list', '--category', 'acme-internal']);

    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'list',
      args: expect.objectContaining({ category: 'unknown' }),
    });
  });
});

describe('main() — search command', () => {
  test('dispatches a query and emits success telemetry', async () => {
    const code = await main(['search', 'field', 'validation']);

    expect(code).toBe(0);
    expect(emitMock).toHaveBeenCalledTimes(1);
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'search',
      exitCode: 0,
      // The raw query is never sent — only that one was provided.
      args: expect.objectContaining({ query: 'used' }),
    });
  });

  test('fails when the query is missing', async () => {
    const code = await main(['search']);

    expect(code).toBe(1);
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'search',
      exitCode: 1,
    });
  });

  // A rejected --limit is clamped like --format, so a typo is never echoed back.
  test.each(['0', 'abc123'])(
    'fails and records invalid when --limit is %s',
    async limit => {
      const code = await main(['search', 'tag', '--limit', limit]);

      expect(code).toBe(1);
      expect(emitMock.mock.calls[0][0]).toMatchObject({
        command: 'search',
        exitCode: 1,
        args: expect.objectContaining({ limit: 'invalid' }),
      });
    }
  );

  test('records a valid --limit as-is', async () => {
    await main(['search', 'tag', '--limit', '5']);

    expect(emitMock.mock.calls[0][0]).toMatchObject({
      args: expect.objectContaining({ limit: '5' }),
    });
  });

  test('fails when --format is invalid', async () => {
    const code = await main(['search', 'tag', '--format', 'bogus']);

    expect(code).toBe(1);
    expect(emitMock.mock.calls[0][0]).toMatchObject({ exitCode: 1 });
  });
});

describe('main() — doctor command', () => {
  test('dispatches doctor and records the format in telemetry', async () => {
    const code = await main(['doctor']);

    expect(code).toBe(0);
    expect(runDoctor).toHaveBeenCalledWith(
      expect.objectContaining({ format: 'json' })
    );
    expect(emitMock).toHaveBeenCalledTimes(1);
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'doctor',
      exitCode: 0,
      args: expect.objectContaining({ format: 'json' }),
    });
  });

  test('defaults to text in an interactive terminal', async () => {
    setTTY(true);

    await main(['doctor']);

    expect(runDoctor).toHaveBeenCalledWith(
      expect.objectContaining({ format: 'text' })
    );
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      args: expect.objectContaining({ format: 'text' }),
    });
  });

  test('honors an explicit --format over the piped default', async () => {
    await main(['doctor', '--format', 'text']);

    expect(runDoctor).toHaveBeenCalledWith(
      expect.objectContaining({ format: 'text' })
    );
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      args: expect.objectContaining({ format: 'text' }),
    });
  });

  test('fails on an unexpected positional', async () => {
    const code = await main(['doctor', 'foo']);

    expect(code).toBe(1);
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'doctor',
      exitCode: 1,
    });
  });

  test('clamps an invalid --format to `invalid` in telemetry', async () => {
    const code = await main(['doctor', '--format', 'banana']);

    expect(code).toBe(1);
    // The raw string must never reach telemetry — it is clamped to an enum.
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'doctor',
      exitCode: 1,
      args: expect.objectContaining({ format: 'invalid' }),
    });
  });
});

describe('main() — migrate command', () => {
  // The version positional is optional, so a mistyped version is otherwise
  // indistinguishable from a path. The hint has to be checked before the
  // positional-count validation, which would reject this as "too many paths".
  test('names the migration a version-ish positional probably meant', async () => {
    const code = await main(['migrate', '18.1', './src']);

    expect(code).toBe(1);
    expect(stderrSpy.mock.calls.flat().join('')).toContain('Did you mean v18?');
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'migrate',
      exitCode: 1,
      args: expect.objectContaining({ version: 'auto' }),
    });
  });
});

describe('main() — validate command', () => {
  test('dispatches validate with the default checks and format', async () => {
    const code = await main(['validate', 'Component.tsx']);

    expect(code).toBe(0);
    expect(runValidateMock).toHaveBeenCalledWith({
      file: 'Component.tsx',
      checks: 'all',
      format: 'json',
    });
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'validate',
      exitCode: 0,
      args: expect.objectContaining({ checks: 'all', format: 'json' }),
    });
  });

  test('defaults to text in an interactive terminal', async () => {
    setTTY(true);

    await main(['validate', 'Component.tsx']);

    expect(runValidateMock).toHaveBeenCalledWith(
      expect.objectContaining({ format: 'text' })
    );
  });

  test('forwards explicit --checks and --format', async () => {
    const code = await main([
      'validate',
      'Component.tsx',
      '--checks',
      'technical',
      '--format',
      'text',
    ]);

    // Piped, so the default would be json: `text` proves the flag won.
    expect(code).toBe(0);
    expect(runValidateMock).toHaveBeenCalledWith({
      file: 'Component.tsx',
      checks: 'technical',
      format: 'text',
    });
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'validate',
      args: expect.objectContaining({ checks: 'technical', format: 'text' }),
    });
  });

  // The exit-code contract the whole command rests on: findings are reported
  // through `hasErrors`, never by throwing, and a warning-only run stays 0.
  test('exits 1 when the report contains errors', async () => {
    runValidateMock.mockResolvedValueOnce({
      output: 'validate output',
      hasErrors: true,
    });

    const code = await main(['validate', 'Component.tsx']);

    expect(code).toBe(1);
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'validate',
      exitCode: 1,
    });
  });

  test('fails with a usage error when the file positional is missing', async () => {
    const code = await main(['validate']);

    expect(code).toBe(1);
    expect(stderrSpy.mock.calls.flat().join('')).toContain(
      'Usage: marigold validate <file.tsx>'
    );
    expect(runValidateMock).not.toHaveBeenCalled();
  });

  test('rejects a second file instead of silently validating only the first', async () => {
    const code = await main(['validate', 'a.tsx', 'b.tsx']);

    expect(code).toBe(1);
    expect(stderrSpy.mock.calls.flat().join('')).toContain(
      'one file at a time'
    );
    // The point of the guard: exiting 0 after checking only a.tsx would read
    // as "both files are fine".
    expect(runValidateMock).not.toHaveBeenCalled();
  });

  test('clamps an invalid --checks to `invalid` in telemetry', async () => {
    const code = await main([
      'validate',
      'Component.tsx',
      '--checks',
      'banana',
    ]);

    expect(code).toBe(1);
    expect(runValidateMock).not.toHaveBeenCalled();
    // The raw string must never reach telemetry — it is clamped to an enum.
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'validate',
      exitCode: 1,
      args: expect.objectContaining({ checks: 'invalid', format: 'json' }),
    });
  });

  test('clamps an invalid --format to `invalid` in telemetry', async () => {
    const code = await main([
      'validate',
      'Component.tsx',
      '--format',
      'banana',
    ]);

    expect(code).toBe(1);
    expect(runValidateMock).not.toHaveBeenCalled();
    expect(emitMock.mock.calls[0][0]).toMatchObject({
      command: 'validate',
      exitCode: 1,
      args: expect.objectContaining({ checks: 'all', format: 'invalid' }),
    });
  });
});

describe('main() — version warning', () => {
  const warning = {
    installed: '17.4.0',
    docs: '18.2.1',
    message:
      'These docs describe @marigold/components 18.2.1, but 17.4.0 is installed.',
  };
  const stderr = () => stderrSpy.mock.calls.flat().join('');
  const stdout = () => stdoutSpy.mock.calls.flat().join('');

  test('docs prints the warning on stderr, not stdout', async () => {
    vi.mocked(runDocs).mockResolvedValueOnce({
      output: 'docs output',
      cacheHit: false,
      slug: 'components/actions/button',
      warning,
    });

    await main(['docs', 'Button', '--format', 'markdown']);

    expect(stderr()).toContain(warning.message);
    expect(stdout()).not.toContain(warning.message);
  });

  test('docs --format json leaves the warning to the JSON field', async () => {
    vi.mocked(runDocs).mockResolvedValueOnce({
      output: '{}',
      cacheHit: false,
      slug: 'components/actions/button',
      warning,
    });

    await main(['docs', 'Button', '--format', 'json']);

    expect(stderr()).not.toContain(warning.message);
  });

  test('search prints the warning on stderr in every format', async () => {
    vi.mocked(runSearch).mockResolvedValueOnce({
      output: '[]',
      cacheHit: false,
      warning,
    });

    await main(['search', 'tag', '--format', 'json']);

    expect(stderr()).toContain(warning.message);
    expect(stdout()).toBe('[]\n');
  });

  test('prints nothing when there is no warning', async () => {
    await main(['docs', 'Button', '--format', 'markdown']);

    expect(stderr()).not.toContain('Warning');
  });
});
