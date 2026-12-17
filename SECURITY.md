# Security policy

## Reporting a vulnerability

Please do not report security issues in public issues, discussions or pull requests.

Report them privately through GitHub instead: open the
[Security tab](https://github.com/marigold-ui/marigold/security) of this repository and choose
**Report a vulnerability**. Only the maintainers can see the report.

Include what you can:

- the affected package and version
- what an attacker can do and under which conditions
- steps or code to reproduce it

We confirm receipt within five working days and keep you updated until the issue is fixed or
closed. Once a fix is released we publish a security advisory and credit you, unless you prefer
not to be named.

## Supported versions

Only the latest release of each `@marigold/*` package receives security fixes. Upgrade to the
latest version before reporting.

## How releases are published

`@marigold/*` packages are published only from CI, with npm trusted publishing and a provenance
attestation that links each version to the commit and workflow that built it. You can verify
installed versions with `npm audit signatures`.
