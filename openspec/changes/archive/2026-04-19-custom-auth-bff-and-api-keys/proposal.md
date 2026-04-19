## Why

The current authentication model is built around a static SPA that redirects the browser into Cognito, stores tokens in `sessionStorage`, and sends bearer tokens directly to the API. That is the wrong long-term boundary for a product where user experience is critical, the web app needs full control over auth screens, and the API must also support user-owned API keys for MCP clients.

## What Changes

- Replace browser-owned OIDC token handling with a server-backed SvelteKit authentication flow that presents custom sign-in and account-recovery UX while keeping Cognito as the initial human identity provider.
- Introduce an internal identity model with application-owned `users`, provider-linked identities, and revocable web sessions so product data and authorization no longer depend directly on Cognito subjects.
- Keep `apps/api-server` as the durable product API and move browser traffic behind the SvelteKit backend-for-frontend instead of exposing browser bearer-token access to the API.
- Add first-party service authentication from the web app to the API server so authenticated browser requests are executed as internal user context at the API boundary.
- Add user-managed API keys for programmatic clients so future MCP installations can authenticate to the API as a specific user without reusing browser or Cognito session credentials.
- **BREAKING** Replace the current static-SPA-and-JWT-authorizer deployment assumptions with a server-hosted web application and application-level API authentication model.

## Capabilities

### New Capabilities
- `internal-user-identity`: Internal user records, provider identity links, and revocable web session records that decouple product identity from Cognito.
- `api-key-authentication`: User-owned API key issuance, storage, revocation, and authenticated API access for programmatic clients such as MCP installations.

### Modified Capabilities
- `oidc-authentication`: Change authentication from browser-executed Authorization Code with PKCE and `sessionStorage` tokens to server-mediated Cognito sign-in that establishes application-owned web sessions.
- `sveltekit-spa`: Change the frontend from a static authenticated SPA that calls the API directly into a server-backed SvelteKit application that owns auth UX, cookie sessions, and browser-to-BFF interaction.
- `api-server`: Change the API contract from JWT-gated browser access to an application API that accepts trusted first-party web calls and user-scoped API key authentication.
- `aws-platform`: Change the platform requirements from static SPA hosting plus API Gateway JWT authorization to infrastructure that hosts the web application runtime, persists auth state, and supports internal service-to-service API calls.

## Impact

- Affected code: `apps/web`, `apps/api-server`, `platform/aws`, shared configuration and deployment documentation
- Affected systems: Amazon Cognito user pools, SvelteKit deployment model, session persistence, internal identity storage, API authentication, future MCP-to-API access
- New dependencies are likely for server-side Cognito integration, session storage, database persistence, passwordless-safe cookie/session handling, and API key hashing
