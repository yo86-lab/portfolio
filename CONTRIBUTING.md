# Contributing

This is a personal portfolio, but issues and pull requests are welcome.

This page is the short version. The detailed rules live in two places, and
they win if this page ever disagrees with them:

- [`README.md`](README.md): prerequisites, scripts, project structure and
  environment variables.
- [`AGENTS.md`](AGENTS.md): the coding rules (comments, unit tests, i18n,
  environment variables, Sentry) and the git conventions. It is written for AI
  coding agents and applies to humans just as well.

## Setup

You need the Node.js version pinned in [`.nvmrc`](.nvmrc) (`nvm use` picks it
up) and [pnpm](https://pnpm.io) 12; the exact pnpm version is pinned by the
`packageManager` field of `package.json`.

```bash
pnpm install
cp .env.example .env.local   # then fill in the values
pnpm dev
```

`pnpm install` also installs the git hooks ([lefthook](https://lefthook.dev),
see [`lefthook.yml`](lefthook.yml)). See
[Getting started](README.md#getting-started) for the details.

## Workflow

1. Create a branch from `main`. Never push to `main` directly.
2. Make your change: one topic per pull request, kept small.
3. Run the [checks](#checks).
4. Open a pull request against `main` and fill in the template.
5. The pull request is **squash-merged**: its title becomes the commit on
   `main`, so the title must follow the commit convention below.

## Commit convention

Commits and pull request titles follow
[Conventional Commits](https://www.conventionalcommits.org):
`type(scope): subject`, in English, imperative mood, lowercase, no final
period. For example:

```text
feat(blog): add article list
```

commitlint checks every commit message through the `commit-msg` hook. To check
a message by hand:

```bash
echo 'feat(blog): add article list' | pnpm exec commitlint
```

The fine print is in [Git conventions](AGENTS.md#git-conventions).

## Checks

Run these before opening a pull request:

```bash
pnpm lint        # ESLint
pnpm check       # Prettier
pnpm typecheck   # TypeScript
pnpm test        # unit tests
```

`pnpm format` fixes most lint and formatting issues. The git hooks run part of
these checks on commit and on push; fix what they report instead of bypassing
them with `--no-verify`. The end-to-end tests are not part of the hooks: run
`pnpm e2e` when your change affects what a visitor sees.

## Reporting a bug or suggesting an idea

[Open an issue](https://github.com/yo86-lab/portfolio/issues/new/choose) with the matching template.
