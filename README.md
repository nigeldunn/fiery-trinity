# Fiery Trinity

Hello-world monorepo scaffold for four packages:

- `apps/mcp-server`: a minimal stdio MCP server with a `hello_world` tool
- `apps/api-server`: a Lambda-oriented HTTP API exposing `GET /greeting`
- `apps/web`: a static SvelteKit SPA that fetches `/greeting`
- `platform/aws`: AWS CDK infrastructure for the Lambda API plus S3 and CloudFront hosting

## Workspace layout

```text
apps/
  api-server/
  mcp-server/
  web/
platform/
  aws/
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

Start the SPA:

```bash
cp apps/web/.env.example apps/web/.env
pnpm dev:web
```

The SPA reads `PUBLIC_API_BASE_URL` and defaults to `http://localhost:3000` if the variable is not set.

## Validation

Run the local package checks:

```bash
pnpm check
```

The zero-dependency Node tests cover:

- API greeting response behavior
- MCP protocol request handling
- SPA greeting fetch helper behavior

## AWS deployment

Build the SPA, then synthesize or deploy the infrastructure:

```bash
pnpm --filter @fiery-trinity/web build
pnpm infra:synth
pnpm infra:deploy
```

The CDK stack outputs:

- `ApiBaseUrl`: base URL for the deployed HTTP API
- `GreetingEndpointUrl`: full URL for the deployed `/greeting` endpoint
- `SpaUrl`: CloudFront URL for the deployed SPA

Use `ApiBaseUrl` as the value for `PUBLIC_API_BASE_URL` in the SPA deployment environment.

