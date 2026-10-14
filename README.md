# project-backend

A REST API backend built with [Hono](https://hono.dev) and deployed on Cloudflare Workers. It uses [Supabase](https://supabase.com) for authentication and file storage, and [Zod](https://zod.dev) for request validation.

Interactive API documentation is served via [Scalar](https://scalar.com) at `/api/v1/docs`.

## Requirements

- [Bun](https://bun.sh)
- A Supabase project (URL, publishable key, and secret key)

## Setup

Install dependencies:

```sh
bun install
```

Create a `.env` file in the project root with the required secrets:

```sh
SUPABASE_URL=https://<your-project>.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
SIGNED_URL_EXPIRATION=3600
```

## Development

Start the dev server with hot reload:

```sh
bun run dev
```

Then open http://localhost:8787. The API is served under the `/api/v1` base path, and the docs are at http://localhost:8787/api/v1/docs.

## Authentication

Send the Supabase access token as a bearer token:

```
Authorization: Bearer <access_token>
```

The `supabaseMiddleware` attaches a Supabase server client to every request, while admin operations use a separate client created with the secret key.

## Deployment

Deploy to Cloudflare Workers with Wrangler:

```sh
bunx wrangler deploy
```

Set the required secrets in the deployed environment with `wrangler secret put` (or your Cloudflare dashboard).
