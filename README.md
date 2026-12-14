# @platformatic/skeleton

A template for Platformatic TypeScript packages.

## Requirements

- Node.js 24.20.0 or later.
- pnpm 11.29.1, as pinned in `package.json`. Do not use Corepack.

## Create a package

1. Copy the template into the new repository.
2. Update the name, description, homepage, repository URL, bugs URL, keywords, and initial version in
   `package.json` and `package.initial.json`.
3. Replace the `skeleton` repository name in `.github/workflows/release.yml` and the package name in this README.
4. Keep the typed export paths in both manifests aligned with the files emitted to `dist`.
5. Add the package implementation under `src` and its tests under `test`. The template intentionally has no example tests.
6. Update this README and `AGENTS.md` with the package-specific documentation and conventions.
7. Run `pnpm install`, then commit the generated `pnpm-lock.yaml` with the manifest changes.

`package.json` is the development and release manifest. `package.initial.json` is a minimal manifest for an initial
placeholder publication; it intentionally omits the development scripts and toolchain dependencies. Do not replace the
development manifest with it during normal development. A placeholder still needs the declared files under `dist`.

## Development

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm test
```

`pnpm run ci` runs the build, typecheck, lint, and coverage checks. Add real tests before relying on its test step.
The CI matrix covers the minimum supported Node.js release and Node.js 26.

Prettier is only run manually with `pnpm run format`. Keep `prettier.config.js` and
`prettier-plugin-space-before-function-paren`; formatting is not part of ESLint or CI.

## Configure npm trusted publishing

An npm package must exist before its trusted publisher can be configured. Complete the initial publication first.
If npm shows `0.0.0-stage`, check the staged package status: the requested version is not public until validation and
any required approval have finished.

For each package, open its npmjs.com page and go to **Settings → Trusted publishing → Add trusted publisher**.
Choose **GitHub Actions** and enter:

| Field | Value |
| --- | --- |
| Organization or user | `platformatic`, or the new repository owner |
| Repository | The new repository name |
| Workflow filename | `release.yml`, without `.github/workflows/` |
| Environment name | `main` |

Enable **Allow npm publish**. The template uses direct publication with `pnpm publish`, not staged publication.
Allowing only staging is not sufficient. Separate dist-tag management permission is not required by this workflow.

Create the `main` environment in the GitHub repository and configure its permitted branches and approval rules.
The workflow already grants `id-token: write` and uses a GitHub-hosted runner. No npm publishing token needs to be
added to GitHub secrets. Complete the first successful OIDC publication within two days of adding the trusted publisher,
or recreate the expired configuration.

## Release

Run **Actions → Publish release → Run workflow** on the intended release branch.
Supply a semver version greater than the current version, or `patch`, `minor`, or `major`.
Select **Release as pre-release** to publish under `next`; otherwise the dist-tag is `latest`.

The workflow installs with a frozen lockfile without a dependency cache, bumps the manifest, refreshes the lockfile,
and commits only those two files. It then pushes, builds and lints through `prepublishOnly`, publishes through OIDC,
and creates release notes using the resolved version and release commit.
Releases run one at a time and have a 20-minute timeout.

The existing `postpublish` hook pushes the branch and force-pushes all tags. Publishing locally therefore has Git
side effects too; do not invoke it without reviewing and authorizing those pushes.

## License

Apache-2.0 - See [LICENSE](LICENSE) for more information.
