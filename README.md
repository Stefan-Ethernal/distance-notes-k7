# Distance Notes

Converts kilometres to miles and remembers the last conversions.

Needs Node 24, pnpm and PostgreSQL 18, with `DATABASE_URL` set to a database you own.

```sh
pnpm install
pnpm db:reset   # creates the schema and empties it
pnpm start      # builds and serves http://localhost:3000 (PORT overrides)
```

## Development

```sh
pnpm dev:web    # Vite with hot reload; needs `pnpm start` running for the API
pnpm typecheck
pnpm test       # unit tests
pnpm test:e2e   # routes and screen; first time: pnpm exec playwright install chromium
```

After changing `prisma/schema.prisma`, create a migration with `pnpm exec prisma migrate dev`.

See `DECISIONS.md` for the choices made and `REPORT.md` for the state of the project.
