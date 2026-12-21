/**
 * Runs the transform through the real fumadocs generator, because what it
 * matches is the printer's output: `keyof XVariants | ` and `object & string`.
 * If a fumadocs or TypeScript bump prints these differently, the prop tables
 * fall back to `keyof ButtonVariants` without any error, and this fails.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { autoTypeTableTransform } from './auto-type-table-transform';

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..'
);

// Shaped like a component's props: an interface the theme fills, one it
// leaves empty, and the open `(string & {})` tail every such prop carries.
const FIXTURE = `
export interface FixtureVariants {
  primary: true;
  secondary: true;
  ghost: true;
}
export interface FixtureSizes {}

export interface FixtureProps {
  variant?: keyof FixtureVariants | (string & {});
  size?: keyof FixtureSizes | (string & {});
}
`;

type Entries = Awaited<ReturnType<typeof generate>>;
let entries: Entries;

const generate = async () => {
  const { createGenerator } = await import('fumadocs-typescript');
  const generator = createGenerator({
    tsconfigPath: path.join(REPO_ROOT, 'tsconfig.json'),
  });
  const docs = await generator.generateDocumentation(
    {
      path: path.join(REPO_ROOT, 'docs/lib/__type-table-fixture__.ts'),
      content: FIXTURE,
    },
    'FixtureProps',
    { transform: autoTypeTableTransform }
  );
  return docs.flatMap(doc => doc.entries);
};

const entry = (name: string) => {
  const found = entries.find(e => e.name === name);
  if (!found) throw new Error(`no entry for ${name}`);
  return found;
};

beforeAll(async () => {
  entries = await generate();
}, 60_000);

describe('autoTypeTableTransform', () => {
  it('replaces `keyof XVariants` with the values the theme declares', () => {
    const { type } = entry('variant');

    expect(type).not.toMatch(/keyof/);
    expect(type).toContain('"ghost" | "primary" | "secondary" | ');
  });

  it('labels a prop with no declared values as `string`', () => {
    expect(entry('size').simplifiedType).toBe('string');
  });
});
