# Fiery Trinity

Hello-world monorepo scaffold for four packages:

- `apps/mcp-server`: a minimal stdio MCP server with a `hello_world` tool
- `apps/api-server`: a product API exposing authenticated endpoints such as `GET /greeting`
- `apps/web`: a server-backed SvelteKit app that owns auth UX, sessions, and browser-facing API access
- `platform/aws`: AWS CDK infrastructure for the Lambda API plus S3 and CloudFront hosting
- `shared/auth`: `@fiery-trinity/auth` workspace package shared by the web and API servers (store, Cognito client, JWT verification)

## Workspace layout

```text
apps/
  api-server/
  mcp-server/
  web/
platform/
  aws/
shared/
  auth/
```

## Prerequisites

- Node.js 22 or later
- `corepack` enabled so `pnpm` can be installed when network access is available
- AWS credentials configured before synthesizing or deploying the CDK stack

## Install

Preferred:

```bash
corepack enable
pnpm install
```

Fallback if `pnpm` is unavailable:

```bash
npm install
```

## Run locally

Start the API server:

```bash
pnpm dev:api
```

Start the MCP server:

```bash
pnpm dev:mcp
```

Start the web app:

```bash
cp apps/web/.env.example apps/web/.env
pnpm dev:web
```

The web app reads its server-side auth and API settings from `apps/web/.env`.

Required web variables:

- `API_SERVER_BASE_URL`: API server base URL, defaults to `http://localhost:3000`
- `COGNITO_ISSUER`: Cognito user pool issuer URL
- `COGNITO_CLIENT_ID`: Cognito app client ID
- `AUTH_STORE_DRIVER`: `sqlite` for local development
- `INTERNAL_API_TOKEN`: shared secret used by the web app when calling the API server
- `AUTH_DB_PATH`: optional SQLite file path for internal users, sessions, and API keys

The web app now uses:

- custom first-party login, sign-up, verification, and password reset screens
- secure session cookies for browser auth
- an internal SQLite auth store for `users`, `user_identities`, `web_sessions`, and `api_keys`
- trusted first-party web-to-API calls plus direct API-key authentication for programmatic clients

## Validation

Run the local package checks:

```bash
pnpm check
```

The zero-dependency Node tests cover:

- API greeting response behavior
- API auth-context normalization for trusted first-party calls
- MCP protocol request handling
- web greeting fetch helper behavior
- web auth-store configuration wiring

## Current architecture notes

The local codebase has moved to an application-owned auth model:

```text
Browser -> SvelteKit web app -> API server
MCP     -> API server with user API key
```

Cognito remains the human identity provider, but the product now maps provider identities into an internal user model. Browser tokens are no longer stored in `sessionStorage`, and the browser does not call the API server with Cognito bearer tokens.

## AWS deployment

The AWS stack now synthesizes:

- a CloudFront distribution for the web app
- a Lambda-backed SvelteKit runtime using the Lambda Web Adapter
- an HTTP API + Lambda for `apps/api-server`
- DynamoDB tables for `users`, `user_identities`, `web_sessions`, and `api_keys`
- Cognito user-pool resources for human sign-in

The remaining platform work is mostly cleanup and hardening rather than basic hosting shape.

## Manual verification

1. Open `/login` and confirm the custom login UI renders instead of redirecting to Cognito Hosted UI.
2. Sign up a user, confirm the account with a verification code, and sign in.
3. Refresh the home page and confirm the web session is restored via the session cookie.
4. Create an API key and confirm the raw key is shown once.
5. Call `GET /greeting` directly against the API server with the created API key and confirm it authenticates as the owning user.
6. Sign out and confirm the protected home page redirects back to `/login`.
