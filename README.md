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
- Docker (for running DynamoDB Local in development)
- AWS credentials configured before synthesizing or deploying the CDK stack

## Install

```bash
corepack enable
pnpm install
```

## Run locally

Start DynamoDB Local and create the auth tables (first run only):

```bash
pnpm db:up
pnpm db:init
```

`db:up` brings up `amazon/dynamodb-local` on `localhost:8000` via `compose.yaml`. `db:init` idempotently creates the four auth tables (`users`, `identities`, `sessions`, `api_keys`) plus the `user_id-created_at-index` GSI on the api-keys table. Data persists in a named Docker volume across restarts; `pnpm db:down` stops the container.

Then start the services:

```bash
pnpm dev:api    # API server on :3000
pnpm dev:mcp    # MCP server on stdio
cp apps/web/.env.example apps/web/.env
pnpm dev:web    # SvelteKit web app on :5173
```

Required environment variables (see `apps/web/.env.example`):

- `API_SERVER_BASE_URL` — API server base URL, default `http://localhost:3000`
- `COGNITO_ISSUER` — Cognito user pool issuer URL
- `COGNITO_CLIENT_ID` — Cognito app client ID
- `INTERNAL_API_TOKEN` — shared secret used by the web app when calling the API server
- `DYNAMODB_ENDPOINT` — `http://localhost:8000` for local dev; leave unset in production Lambda
- `AWS_REGION` — `local` for DynamoDB Local; the real region in production
- `AUTH_USERS_TABLE`, `AUTH_IDENTITIES_TABLE`, `AUTH_SESSIONS_TABLE`, `AUTH_API_KEYS_TABLE` — table names

The API server process needs the same DynamoDB and `INTERNAL_API_TOKEN` variables in its environment; export them in your shell or use a process manager that shares them with both servers.

The web app provides:

- custom first-party login, sign-up, verification, and password reset screens
- secure session cookies for browser auth
- a DynamoDB-backed auth store for `users`, `user_identities`, `web_sessions`, and `api_keys`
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
- Cognito JWT verification against JWKS (signature, iss, aud, exp, token_use)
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

There is a separate `FieryTrinityGitHubOidc` stack that creates:

- the GitHub Actions OIDC provider (`token.actions.githubusercontent.com`)
- a `FieryTrinityGitHubDeploy` IAM role trusted by this repo, scoped via `sub` claim

### One-time account setup

Run these locally with AWS credentials once per AWS account+region:

```bash
corepack pnpm --filter @fiery-trinity/aws exec cdk bootstrap
corepack pnpm --filter @fiery-trinity/aws exec cdk deploy FieryTrinityGitHubOidc
```

Note the `GitHubDeployRoleArn` output. In the GitHub repo settings → Environments → `production`, add:

- Variable `AWS_DEPLOY_ROLE_ARN` = the role ARN
- Variable `AWS_REGION` = e.g. `us-east-1` (optional, defaults to `us-east-1`)

If an OIDC provider for GitHub Actions already exists in the account, pass its ARN via context instead of creating a new one:

```bash
cdk deploy FieryTrinityGitHubOidc --context existingOidcProviderArn=arn:aws:iam::<acct>:oidc-provider/token.actions.githubusercontent.com
```

To restrict the role further (e.g. only `main`), override `githubAllowedRefs`:

```bash
cdk deploy FieryTrinityGitHubOidc --context githubAllowedRefs=repo:nigeldunn/fiery-trinity:ref:refs/heads/main
```

### Ongoing deploys

After the one-time setup, every push to `main` triggers `.github/workflows/deploy.yml`, which:

1. assumes `FieryTrinityGitHubDeploy` via OIDC (no long-lived AWS keys in GitHub)
2. runs `pnpm -r run check`
3. runs `cdk deploy FieryTrinityHelloWorld` with `--require-approval never`
4. publishes `cdk-outputs.json` (including `WebUrl`, `ApiBaseUrl`, Cognito IDs) to the workflow summary

You can also trigger it manually from the Actions tab via `workflow_dispatch`.

## Manual verification

1. Open `/login` and confirm the custom login UI renders instead of redirecting to Cognito Hosted UI.
2. Sign up a user, confirm the account with a verification code, and sign in.
3. Refresh the home page and confirm the web session is restored via the session cookie.
4. Create an API key and confirm the raw key is shown once.
5. Call `GET /greeting` directly against the API server with the created API key and confirm it authenticates as the owning user.
6. Sign out and confirm the protected home page redirects back to `/login`.
