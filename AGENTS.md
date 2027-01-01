# AGENTS.md

Instructions for coding agents (Claude Code, Codex and others). Users of the packages: see the README of each package.

## Project

A pnpm monorepo of Rollup plugins (`packages/*`), published to npm. So far it holds `@mheob/rollup-plugin-copy` (`packages/copy`), which copies asset files and keeps their folder structure.

## Stack and toolchain

- **Vite+ is the only toolchain** (`vite-plus`, CLI `vp`): `vp check` (format, lint, types), `vp fmt`, `vp lint`, `vp test`, `vp pack` (library build).
  - The root `vite.config.ts` holds the `fmt`, `lint`, `staged` and `test` blocks, the `vite.config.ts` of each package its `pack` block and test name.
  - Do not add `vitest.config.ts`, `tsdown.config.ts`, `oxlint.config.ts`, `.oxlintrc.json`, `.oxfmtrc.json`, ESLint, Prettier, Turborepo, Husky or lint-staged.
  - Tests import from `vite-plus/test`, Vite APIs from `vite-plus` (lint rule `vite-plus/prefer-vite-plus-imports`).
  - Formatting and linting come from `@mheob/oxfmt-config` and `@mheob/oxlint-config`.
- **The build** (`vp pack`) writes minified ESM to `dist/index.js` and the types to `dist/index.d.ts`. `package.json` publishes exactly these names, so `fixedExtension` stays `false`.
- **pnpm 12** with `catalogMode: strict` in `pnpm-workspace.yaml`.
  - Every dependency is `"catalog:"` in `package.json`. Versions live only in the catalog; the Rollup range the plugins support is in the catalog `peers`.
  - Run `pnpm check:catalog` and `pnpm check:vite-plus` after touching dependencies. The Vite+ versions (`vite-plus`, `vite`, `vitest`, `@vitest/coverage-v8`, `oxfmt`, `oxlint`) move together.
  - `minimumReleaseAge` installs only versions that are at least a day old.
- **Node.js 26** (`.node-version`) for development and CI.
- **Git hooks** live in `.vite-hooks/` and are installed by `pnpm install` (`prepare`: `vp config`): commitlint on `commit-msg`, `vp staged` on `pre-commit`, `changeset status` on `pre-push`, `vp install` on `post-merge` when the lockfile changed.

## Commands

Run them from the repository root.

| Task                                  | Command                                         |
| ------------------------------------- | ----------------------------------------------- |
| Install (also installs the Git hooks) | `pnpm install`                                  |
| Format, lint, types                   | `vp check` (`vp check --fix` fixes what it can) |
| Tests (watch mode)                    | `vp test`                                       |
| Tests once, with coverage             | `vp test run --coverage`                        |
| Build all packages                    | `pnpm build`                                    |
| Catalog and Vite+ version checks      | `pnpm check:catalog`, `pnpm check:vite-plus`    |
| Commit (czg)                          | `pnpm commit`                                   |
| Add a changeset                       | `pnpm changeset`                                |

A change is done when `vp check` reports 0 errors and 0 warnings, `vp test run` passes and `pnpm build` builds.

## Conventions

- Commit messages follow Conventional Commits (`@mheob/commitlint-config`).
- Every change to a published package gets a changeset; Changesets writes the `CHANGELOG.md` files, which are not formatted by hand.
- Tests sit next to the code (`*.test.ts`).
- Releases: `.github/workflows/release.yml` opens the release pull request and publishes to npm once it is merged. It writes to GitHub with the token of the release GitHub App (variable `BOT_APP_ID`, secret `BOT_PRIVATE_KEY`) and publishes to npm through trusted publishing (OIDC, configured on npmjs.com for `release.yml`), without an npm token. The workflow's file name must stay `release.yml`.
