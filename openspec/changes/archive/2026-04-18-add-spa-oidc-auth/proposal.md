## Why

The current system serves a fully public SPA and API, which is fine for the hello-world scaffold but does not establish the authentication boundary the product will need. Adding OIDC now creates a secure baseline for the browser, API, and AWS deployment model while the codebase is still small and easy to shape.

## What Changes

- Add OIDC authentication for the SPA using Authorization Code with PKCE against Amazon Cognito.
- Require authentication before any SPA content is usable, including initial application entry.
- Store browser tokens in `sessionStorage` so authenticated state survives reloads within a tab without persisting across browser restarts.
- Protect API routes with an API Gateway HTTP API JWT authorizer instead of leaving them publicly accessible.
- Pass authenticated identity claims into the application for basic user context while deferring roles and scopes to a later change.
- Replace permissive public CORS and deployment assumptions with explicit configuration for authenticated SPA-to-API traffic.

## Capabilities

### New Capabilities
- `oidc-authentication`: OIDC login, callback handling, browser token lifecycle, logout, and authenticated identity context for the SPA and API integration.

### Modified Capabilities
- `sveltekit-spa`: Change the SPA from a public hello-world page to an application that requires login before use and performs authenticated API calls.
- `api-server`: Change the API contract from public browser access to authenticated access using JWT-backed identity.
- `aws-platform`: Change the platform requirements to provision and connect Cognito-backed OIDC settings and API Gateway JWT authorization for the deployed system.

## Impact

- Affected code: `apps/web`, `apps/api-server`, `platform/aws`
- Affected systems: Amazon Cognito user pools, API Gateway HTTP API authorization, SPA runtime configuration, browser token handling
- New dependencies are likely in the SPA for OIDC client behavior, though provider choice and exact library selection remain implementation details
