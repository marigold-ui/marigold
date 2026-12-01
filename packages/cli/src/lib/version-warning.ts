import { installedVersion } from './doctor/package-json.js';
import { compareVersions } from './doctor/version.js';
import { type Manifest, loadManifest } from './manifest.js';

const COMPONENTS = '@marigold/components';
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

export interface VersionWarning {
  installed: string;
  docs: string;
  message: string;
}

// New components and props ship in minor releases, fixes in patches. An app a
// patch behind is missing nothing the docs describe, and many apps always are,
// so a warning there would fire on nearly every call and get ignored.
const minorOf = (version: string): string =>
  `${version.split('.').slice(0, 2).join('.')}.0`;

/**
 * The docs always describe the latest release. Warn when the app has an older
 * minor or major version of `@marigold/components`, so a reader knows a prop
 * may not exist for them yet. Silent when either version is unknown.
 */
export const versionWarning = (
  manifest: Pick<Manifest, 'packages'> | null,
  cwd: string
): VersionWarning | null => {
  const docs = manifest?.packages?.[COMPONENTS];
  const installed = installedVersion(cwd, COMPONENTS);
  // The docs version comes from the network and is printed to the terminal.
  // Anything but a plain semver is ignored, so nothing else can ride along.
  if (
    !docs ||
    !SEMVER.test(docs) ||
    !installed ||
    compareVersions(minorOf(installed), minorOf(docs)) >= 0
  ) {
    return null;
  }
  return {
    installed,
    docs,
    message: `These docs describe ${COMPONENTS} ${docs}, but ${installed} is installed. Some components or props may not exist in your version.`,
  };
};

// A one-line notice must not hold back the output it sits under. On a cold
// cache the manifest is fetched, so cap the wait like `doctor` does.
const MANIFEST_TIMEOUT_MS = 2500;

/** Never throws: a missing manifest only means no warning. */
export const loadVersionWarning = async ({
  cwd = process.cwd(),
  offline,
}: {
  cwd?: string;
  offline?: boolean;
} = {}): Promise<VersionWarning | null> => {
  try {
    // Outside an app there is nothing to compare, so skip the fetch entirely.
    if (!installedVersion(cwd, COMPONENTS)) return null;
    const { manifest } = await loadManifest({
      offline,
      timeoutMs: MANIFEST_TIMEOUT_MS,
    });
    return versionWarning(manifest, cwd);
  } catch {
    return null;
  }
};
