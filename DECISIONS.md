# Decisions

| # | Decision | Options | Reason |
|---|---|---|---|
| 1 | One package: `src/server` and `src/web` | Workspace with several packages | Two small parts that ship together; a workspace would only add configuration. |
| 2 | NestJS serves the built React files | Separate web server; server-side rendering | Everything must run on port 3000 through one command. |
| 3 | `pnpm start` builds first | Build in `postinstall`; a separate build step | Only install, reset and start are promised to work in a fresh clone, and the build can never be stale. Costs a few seconds per start. |
| 4 | Prisma 7.10.1 | Prisma 8.0.1 | `@prisma/client` has no stable 8 release yet; CLI, client and adapter stay on one version. |
| 5 | `db:reset` applies migrations, then truncates | `prisma migrate reset`, which drops the schema | Same outcome without dropping anything else in the schema. It does not repair a table that was changed by hand. |
| 6 | `km` is stored and returned exactly as entered (`12.50` stays `12.50`) | Decimal column, returning `12.5` | The product remembers what was converted. To calculate with `km` in SQL, cast it. |
| 7 | `miles` always has 2 decimals (`0.00`, `62.14`), calculated with integers (`BigInt`) | Floating point; a decimal library | Exact half-up rounding without a dependency; floating point can get exact halves wrong. |
| 8 | `km` must be a JSON string; the number `12.5` answers 400 | Also accept numbers | The specified contract is a string matching a pattern. |
| 9 | Every 400, including malformed JSON, has the `VALIDATION_ERROR` body | NestJS default body for malformed JSON | Clients handle one error shape. |
| 10 | `id` is an increasing integer and defines "newest" | UUID, sorted by `createdAt` | Ids do not tie; timestamps can. Ids are guessable, which does not matter without private data. |
| 11 | The screen trims spaces and leaves validation to the server | Repeat the pattern in the browser | One source for the rule and its message. |
| 12 | One history shared by all visitors | History per user or browser | The description has no users or accounts. |
| 13 | Unit tests for the calculation and pattern, Playwright tests for routes and screen | API tests with a mocked database | The end-to-end tests run the real application against PostgreSQL. They use their own schema (`e2e`) and port 3100, so they do not empty the real history. |
| 14 | Small GitHub Actions workflow, commits directly on `main` | No CI; pull requests | CI keeps the checks running for later work; nobody is available to review a pull request. |
