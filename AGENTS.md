# Notes for agents (and humans)

Next.js 16 (App Router) site for the Monash Association of Coding. Content comes from Sanity, email goes out through Resend, and there is no database. The shared server, auth, analytics, lint and tsconfig setup comes from the `@monashcoding/*` packages. Their READMEs live in `node_modules/@monashcoding/<pkg>/README.md`, so read those before working around them.

## Commands

- `npm run dev`: dev server. Sanity fetches are uncached in dev.
- `npm run lint`: oxlint with the MAC preset (`oxlint.config.ts`). `npm run lint:fix` fixes what it can.
- `npm run typecheck`: `tsc --noEmit`.
- Run lint and typecheck before pushing. The package manager is npm (`packageManager` in `package.json`).
- Commits follow Conventional Commits, enforced by commitlint in a husky `commit-msg` hook. Example: `feat(team): ...`, `fix(api): ...`.

## Layout

- `app/(site)/`: public pages. Its layout loads analytics, so `/studio` is not tracked.
- `app/studio/`: embedded Sanity Studio.
- `app/api/`: route handlers (`send`, `event-reminder`, `revalidate`, `instagram`, `health`).
- `app/ingest/`: PostHog proxy. Don't remove it, and keep `skipTrailingSlashRedirect` in `next.config.ts`.
- `lib/`: env, logger, auth, analytics, rate limits, and Sanity/YouTube/Instagram helpers.
- `sanity/`: client, queries and schemas.
- `scripts/`: Notion → Sanity committee sync. It runs on its own server and is excluded from lint.

## Data flow

Pages are static (`revalidate = false`). They fetch with `client.fetch(query, params, sanityFetchOptions(['<documentType>']))`. When a document is published, Sanity calls `/api/revalidate`, which runs `revalidateTag(<documentType>)`. Tag each fetch with the Sanity document types it reads, or it won't update after publish.

## Environment variables

`lib/env.ts` is the only place that reads `process.env`. Everywhere else, use `import { env } from '@/lib/env'` and then `env.FOO`.

Adding a variable:

1. In `lib/env.ts`, add a zod type in the first object and `FOO: process.env.FOO` in the second. The literal `process.env.FOO` is required so Next can inline `NEXT_PUBLIC_*` values.
2. Put the local value in `.env.local` and a placeholder with a comment in `.env.example`.
3. Prod value:
   - **Server-only secret:** set it in Dokploy. Mark it `.optional()` in `lib/env.ts`, because the Docker build runs without secrets. Check that it exists where it's used (see `app/api/revalidate/route.ts`).
   - **`NEXT_PUBLIC_*`:** this is baked in at build time, and the build runs in GitHub Actions, so **setting it in Dokploy does nothing**. Add it as a GitHub repo Variable, an `ARG`/`ENV` in `Dockerfile`, and a build-arg in `.github/workflows/deploy.yml`. Commit `29dc698` (PostHog token) is the example to copy.

Changing only a value needs no code change. Build-time values need a rebuild, and Dokploy values need a redeploy. More detail is in `docs/deploy.md`.

## Logging

Use `logger` from `@/lib/log`, not `console.*`. Use `logger.child('scope')` per route or feature. It writes one JSON line per event to stdout/stderr, which ends up in Dokploy container logs. It is **not** sent to PostHog.

```ts
logger.error('Failed to fetch team summary', error, { team })
```

## API routes

Use `@monashcoding/server`. Don't write try/catch or hand-build error responses.

```ts
import { handleRoute, httpError, parseBody } from '@monashcoding/server'
import { z } from 'zod'
import { logger } from '@/lib/log'
import type { NoParams } from '@/lib/route'

const body = z.object({ name: z.string().trim().min(1) })

export const POST = handleRoute<NoParams>(async (request) => {
  const { name } = await parseBody(request, body) // bad body -> 422 automatically

  if (name === 'taken') throw httpError.conflict('That name is taken.')

  return Response.json({ ok: true })
}, { logger: logger.child('my-route') })
```

- Routes without path params pass `NoParams`.
- Rate limiters live in `lib/rate-limit.ts` (`createRateLimiter`, keyed by `clientAddress`).

## Auth (MAC sign-in)

- `lib/mac-auth.ts` wraps `@monashcoding/auth`.
- Client session: `useMacSession(macAuth)` from `@monashcoding/auth/react`.
- Sign in with `macAuth.signIn(provider)` and sign out with `signOutOfMac()`.
- Show names with `displayName(user)`, because the name can be empty.
- The site only decodes the token to decide what to show. Apps that act on it must verify it themselves.
- Local dev: `localhost` can't talk to auth.monashcoding.com. Set `NEXT_PUBLIC_MAC_AUTH_MOCK=member` or `committee` in `.env.local` to get a fake session (ignored in production).

## Analytics

`<Analytics />` (`components/Analytics.tsx`) starts Google Analytics and PostHog through `@monashcoding/analytics` and identifies users by `macUserId`. PostHog stays off when `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` is unset.

## Code style

- Use type-only imports: `import type { X }` or `import { type X, y }`.
- Put a blank line before `return` and between logical blocks. `npm run lint:fix` applies this.
- Some anti-slop rules are set to `warn` in `oxlint.config.ts` while old code catches up: type assertions, `filter().map()`, runtime `typeof`, loose dictionary types. Don't add new cases.
- The path alias is `@/*` (repo root).
