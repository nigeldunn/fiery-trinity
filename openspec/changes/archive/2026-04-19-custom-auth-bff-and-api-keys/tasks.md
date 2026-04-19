## 1. Identity and persistence foundations

- [x] 1.1 Choose and wire the persistence layer needed for internal users, provider identities, web sessions, and API keys.
- [x] 1.2 Add schema and data-access support for `users`, `user_identities`, `web_sessions`, and `api_keys`.
- [x] 1.3 Define the internal auth-context shape shared by first-party web calls and API-key-authenticated API requests.

## 2. Server-backed web application runtime

- [x] 2.1 Convert `apps/web` from static output to a server-backed SvelteKit deployment model.
- [x] 2.2 Add secure session-cookie handling, server-side session lookup, and protected-route gating in the SvelteKit runtime.
- [x] 2.3 Remove the browser-owned OIDC callback and `sessionStorage` token flow from the web app.

## 3. Cognito-backed custom web auth

- [x] 3.1 Implement server-mediated Cognito sign-in that resolves or creates the internal user and establishes a web session.
- [x] 3.2 Implement custom web routes and forms for sign-in, logout, and the first required recovery or verification flows.
- [x] 3.3 Expose authenticated internal user context to the web application runtime for protected rendering and actions.

## 4. API server authentication and first-party trust

- [x] 4.1 Implement first-party service authentication from `apps/web` to `apps/api-server`.
- [x] 4.2 Update `apps/api-server` to reject untrusted user-context assertions and to normalize authenticated requests into the shared internal auth context.
- [x] 4.3 Update protected API behavior, including `/greeting`, to accept trusted first-party web calls and user API keys instead of browser JWT access tokens.

## 5. API key management and programmatic auth

- [x] 5.1 Implement authenticated web UI and server actions for creating, listing, and revoking user-owned API keys.
- [x] 5.2 Implement API-key generation, prefixing, hashing, one-time display, and revocation behavior in the backend.
- [x] 5.3 Add API-key authentication to `apps/api-server` so direct programmatic clients can act as the owning internal user.

## 6. Platform and rollout updates

- [x] 6.1 Update `platform/aws` to deploy the server-backed web runtime, auth persistence dependencies, and API runtime integration.
- [x] 6.2 Replace static-SPA and JWT-authorizer-specific configuration, outputs, and documentation with the new application-owned auth model.
- [x] 6.3 Add or update tests and validation steps for login, session restoration, logout, trusted web-to-API calls, and API-key-authenticated API access.
