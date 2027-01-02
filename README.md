# Portfolio

<!-- TODO (owner): draft pitch, to rework -->

> Product-minded full-stack developer who moved into software in early 2024.
> Now completing a master's degree as an apprentice at Matera, a French proptech
> startup, where I ship Ruby on Rails and React features with users always in
> mind.
>
> **Live:** yoannauroy.fr _(upcoming)_

Personal portfolio website, built as a full-stack React application with
server-side rendering and a built-in [MCP](https://modelcontextprotocol.io)
server.

## Tech stack

| Tool                                                                                     | Why it is here                                                                                 |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [TanStack Start](https://tanstack.com/start)                                             | Full-stack React framework: SSR, server functions and server routes, built on Vite.            |
| [TanStack Router](https://tanstack.com/router)                                           | Type-safe, file-based routing (`src/routes/`).                                                 |
| [TanStack Query](https://tanstack.com/query)                                             | Server-state fetching and caching, integrated with SSR.                                        |
| [TanStack Form](https://tanstack.com/form)                                               | Type-safe, headless forms with first-class validation.                                         |
| [React 19](https://react.dev) + [React Compiler](https://react.dev/learn/react-compiler) | Automatic memoization, no manual `useMemo` / `useCallback`.                                    |
| [Paraglide JS](https://inlang.com/m/gerre34r/library-inlang-paraglideJs)                 | Compile-time, type-safe i18n with tree-shaken messages. English (default), French and Spanish. |
| [T3 Env](https://env.t3.gg)                                                              | Environment variables validated with Zod, split between server and client.                     |
| [Sentry](https://sentry.io)                                                              | Error monitoring and tracing on both server and client.                                        |
| [MCP server](https://modelcontextprotocol.io)                                            | Exposes the portfolio to AI assistants at `/mcp` (stateless Streamable HTTP, tools to come).   |
| [Tailwind CSS 4](https://tailwindcss.com)                                                | Utility-first styling through the Vite plugin.                                                 |
| [React Aria Components](https://react-spectrum.adobe.com/react-aria/)                    | Accessible primitives (button, menu, tooltip…) behind the base UI components.                  |
| [Lucide](https://lucide.dev) + country-flag-icons                                        | Tree-shaken SVG icons and flags.                                                               |
| [oxlint](https://oxc.rs/docs/guide/usage/linter) + [Prettier](https://prettier.io)       | Type-aware linting and consistent formatting.                                                  |

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) Active LTS — the exact version is pinned in
  `.nvmrc` (`nvm use` picks it up).
- [pnpm](https://pnpm.io) 12. Install any recent pnpm; on first use in the
  project it switches to the exact version pinned in the `packageManager` field
  of `package.json`:

  ```bash
  npm install -g pnpm@latest
  ```

### Install and run

```bash
pnpm install
cp .env.example .env.local   # then fill in the values
pnpm dev
```

The app is served at <http://localhost:3000>.

`pnpm install` also installs the git hooks ([lefthook](https://lefthook.dev),
see `lefthook.yml`).

## Scripts

| Command                | Description                                                                                                            |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`             | Start the dev server on port 3000, loading `.env.local` and Sentry instrumentation.                                    |
| `pnpm build`           | Build the production Node server into `.output/`.                                                                      |
| `pnpm start`           | Run the production build (with Sentry server instrumentation).                                                         |
| `pnpm test`            | Run the unit tests once with Vitest.                                                                                   |
| `pnpm coverage`        | Run the unit tests with a V8 coverage report in `coverage/`; fails below 100%.                                         |
| `pnpm e2e`             | Run the Playwright end-to-end tests against the production build (first run: `pnpm exec playwright install chromium`). |
| `pnpm lighthouse`      | Build, then check the performance budget (`lighthouserc.json`) with Lighthouse. Needs Chrome.                          |
| `pnpm preview`         | Preview the production build with Vite.                                                                                |
| `pnpm generate-routes` | Regenerate `src/routeTree.gen.ts` (runs a Vite build).                                                                 |
| `pnpm lint`            | Lint the code with oxlint.                                                                                             |
| `pnpm format`          | Format with Prettier and auto-fix oxlint issues.                                                                       |
| `pnpm check`           | Check formatting with Prettier.                                                                                        |
| `pnpm typecheck`       | Type-check with `tsc --noEmit` (generates `src/paraglide/` first).                                                     |

## Project structure

```text
.
├── locales/               # Translation messages: <concern>.<locale>.json (en, fr, es)
├── project.inlang/        # inlang project settings and Paraglide compiler options
├── src/
│   ├── components/        # UI components
│   ├── content/           # Site content, validated by zod
│   ├── integrations/      # Third-party providers (TanStack Query, Sentry, MCP server)
│   ├── pages/             # Page components, rendered by the routes
│   ├── routes/            # File-based routes (thin: wiring, loaders, /mcp)
│   ├── utils/             # Helpers
│   ├── paraglide/         # Generated by Paraglide at build time (gitignored)
│   ├── env.ts             # Typed, validated environment variables
│   ├── router.tsx         # Router setup
│   ├── routeTree.gen.ts   # Generated route tree (committed, do not edit)
│   └── styles.css         # Global styles and Tailwind entry point
├── instrument.server.mjs  # Sentry server-side instrumentation
└── vite.config.ts         # Vite, TanStack Start, Paraglide and Tailwind config
```

## Environment variables

All variables are declared and validated in [`src/env.ts`](src/env.ts) with
T3 Env, so a missing or malformed value fails fast at build/run time. Client-side
variables must be prefixed with `VITE_`.

[`.env.example`](.env.example) lists every variable with a short description:
copy it to `.env.local` (gitignored) and fill in the values.

## Deployment

The site is self-hosted on a VPS, in a container behind a reverse proxy. The same
image runs in staging and in production: the server reads the variables that
differ when it starts.

```bash
docker build --build-arg SENTRY_RELEASE="$(git rev-parse HEAD)" -t portfolio .
docker run --rm -p 3000:3000 --env-file .env.local portfolio
```

To upload the source maps to Sentry, the build also needs the `SENTRY_ORG` and
`SENTRY_PROJECT` arguments and the auth token, passed as a secret:

```bash
docker build \
  --build-arg SENTRY_RELEASE="$(git rev-parse HEAD)" \
  --build-arg SENTRY_ORG=<org> \
  --build-arg SENTRY_PROJECT=<project> \
  --secret id=SENTRY_AUTH_TOKEN \
  -t portfolio .
```

[`.env.example`](.env.example) tells which variables are read by the build and
which at startup.

## Contributing

- Commits follow [Conventional Commits](https://www.conventionalcommits.org):
  `type(scope): subject` — in English, imperative mood, lowercase, no final
  period.
- One pull request per topic, kept small and focused.
- Pull requests are **squash-merged**: the PR title becomes the commit on
  `main`, so it must itself be a valid Conventional Commit.
- The changelog will be generated from those commits by
  [release-please](https://github.com/googleapis/release-please) _(upcoming)_.
- Run `pnpm lint` and `pnpm check` before opening a PR.
- Git hooks enforce most of this locally; do not bypass them with
  `--no-verify`.
- CI (`.github/workflows/pull-request.yml`) runs lint, format check,
  typecheck, unit tests with coverage, the production build, the Playwright
  end-to-end tests and the Lighthouse performance budget on every pull request.
- Guidance for AI coding agents lives in [`AGENTS.md`](AGENTS.md).
