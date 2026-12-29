# Report

## What was built

Distance Notes, one application on port 3000:

- **Screen at `/`** (React, Vite): kilometres field, "Convert" button, result and the last 10
  conversions, newest first. It shows messages for invalid input and for a failing server.
- **`POST /api/conversions`** and **`GET /api/conversions`** (NestJS, Prisma, PostgreSQL), as specified.
  Miles are calculated with integers, so half-up rounding is exact.

The choices made are in `DECISIONS.md`.

## How to run it

Needs Node 24, pnpm and PostgreSQL 18, with `DATABASE_URL` set.

```sh
pnpm install
pnpm db:reset   # creates the schema and empties it: the history is deleted
pnpm start      # http://localhost:3000
```

## How to run the tests

```sh
pnpm typecheck
pnpm test                                # unit tests: calculation and input pattern
pnpm exec playwright install chromium    # first time only
pnpm test:e2e                            # routes and screen, in a real browser
```

The end-to-end tests start their own server on port 3100 and use a separate schema, `e2e`, in the same
database. They leave the real history alone; the `e2e` schema stays behind afterwards.
GitHub Actions runs all of this on every push to `main` and on pull requests.

## What was checked

- Type check, 31 unit tests and 7 end-to-end tests pass, locally and in GitHub Actions.
- In a fresh clone from GitHub, `pnpm install`, `pnpm db:reset` and `pnpm start` worked. Both routes were
  called there, and the screen was used in Chromium at desktop and phone width.

## Known gaps

- No accounts: everyone who can reach the application sees and adds to the same history.
- No rate limiting, HTTPS or security headers. Add these before putting it on the public internet.
- Old conversions are never deleted, although only the last 10 are shown.
- A decimal comma (`12,5`) is rejected with an explanation, not converted.
- An open screen does not show other people's conversions until it is reloaded or used.
- `pnpm start` builds on every start and needs the development dependencies; there is no separate
  production package.
- Prisma is on version 7, because the version 8 client had no stable release.
- Tested in Chromium only, not in Firefox or Safari.

STATUS: DONE
