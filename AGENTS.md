# Skeleton Agent Instructions

## Scope and template adaptation

- This repository is a template for Platformatic TypeScript packages. Keep it small and generic.
- Follow the setup checklist in `README.md` when adapting it to a new package.
- Keep names, repository URLs, engine requirements, and typed exports aligned between `package.json` and
  `package.initial.json`. The latter is a minimal placeholder manifest, not the development manifest.
- Update the repository name in the release-notes command when creating a derived package.
- Do not add example tests or tarball checks unless explicitly requested.

## Runtime and tooling

- Support Node.js `>=24.20.0`. CI covers Node.js 24.20.0 and 26.
- Use pnpm 11.29.1 from `packageManager`; do not use Corepack or silently change its major version.
- Keep TypeScript on `^6.0.3` unless an upgrade is explicitly requested.
- Use ESM and StandardJS conventions. Preserve the space before function parentheses.
- Keep Prettier and `prettier-plugin-space-before-function-paren` for manual formatting only.
  Do not integrate Prettier with ESLint or execute it automatically in CI or hooks.
- Assign awaited results to variables before parsing them or accessing their properties.
- Use stable, package-specific error codes for errors. Release CLI errors use `@fastify/error`.

## Verification

- Install dependencies with `pnpm install --frozen-lockfile`.
- Run `pnpm run build`, `pnpm run typecheck`, and `pnpm run lint` after relevant changes.
- Run the package tests when present. `pnpm run ci` also runs coverage checks.
- The uncustomized template has no tests. Report that limitation rather than inventing a passing test result.
- Do not run `scripts/bump-version.ts` in this checkout as a check: it writes files and creates a Git commit.

## Releases and Git side effects

- Publishing uses GitHub Actions OIDC with environment `main` and direct publishing permission on npm.
  Do not switch to staged publishing or add publishing tokens without an explicit request.
- Release tags and notes must use the resolved manifest version and the commit after the bump.
- Version bumps must reject missing, invalid, unchanged, or decreasing versions before writing files.
- Release commits include only `package.json` and `pnpm-lock.yaml`, preserving unrelated work.
- Preserve the existing actor identity mapping and fallback unless explicitly asked to change them.
- Preserve the existing `postpublish` hook unless explicitly asked to change it. It pushes the branch and
  force-pushes all tags; publication requires authorization for those Git side effects too.
- Do not create commits, push, tag, or publish as part of routine verification.
- Keep Actions pinned to verified commit SHAs with their versions in comments.
