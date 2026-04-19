## Context

The repository currently implements authentication as a browser-owned OIDC flow. The SvelteKit frontend is deployed as static assets, the browser is redirected into Cognito Hosted UI, tokens are stored in `sessionStorage`, and the browser calls the API server directly with bearer tokens. The API boundary is enforced at API Gateway with JWT authorization.

That shape conflicts with the product direction in three ways. First, the web app needs full control over sign-in, recovery, and account-management experience, which hosted redirects cannot provide. Second, the API server must remain a durable product API because the future MCP server will call it directly. Third, the system needs user-owned API keys that represent stable product users rather than Cognito-specific identities.

This change introduces a backend-for-frontend architecture in `apps/web`, keeps `apps/api-server` as the primary product API, and adds an internal user model that decouples product identity from Cognito.

## Goals / Non-Goals

**Goals:**
- Move browser authentication from hosted redirects and browser token storage to a server-mediated web session owned by the SvelteKit application.
- Keep Amazon Cognito as the initial human identity provider while making internal product identity independent from Cognito-specific subjects.
- Preserve `apps/api-server` as the durable API boundary for both the web app and future MCP clients.
- Introduce first-party web-to-API authentication that lets the web app call the API on behalf of an authenticated internal user.
- Introduce user-owned API keys for programmatic access and future MCP integration.
- Create a platform shape that can host a stateful web runtime, persist auth data, and support application-level API authentication.

**Non-Goals:**
- Implement third-party IdP federation in this change.
- Implement the MCP client's API-key consumption flow in this change.
- Define fine-grained business authorization beyond a minimal actor/scopes model.
- Build every future account-management surface beyond the auth and API-key flows needed to establish the architecture.
- Eliminate Cognito from the stack entirely.

## Decisions

### Use SvelteKit as the backend-for-frontend
`apps/web` will stop being a static export and become a server-backed SvelteKit application that renders auth pages, owns session cookies, and mediates browser access to the API server.

Why this over alternatives:
- It gives the product full control over auth UX without introducing a separate web-specific backend service.
- It matches the existing frontend framework, reducing duplication in routing, rendering, and deployment ownership.
- It creates a same-origin boundary for browser traffic, which simplifies cookie handling and removes the need for browser bearer-token API calls.

Alternative considered:
- A standalone auth/BFF service would also work, but it would add a second application surface next to SvelteKit without solving a problem unique to this repo.

### Keep Cognito for human authentication, not product identity
Cognito will remain the initial authentication provider for human users, but the system will map successful sign-ins onto application-owned `users` and `user_identities` records.

Why this over alternatives:
- It preserves the AWS-first deployment posture and avoids replacing the provider while auth is still being re-architected.
- It lets the product switch or add IdPs later without changing domain ownership, sessions, or API keys.
- It keeps provider-specific identifiers out of the durable product data model.

Alternative considered:
- Using Cognito `sub` as the canonical user ID would reduce initial schema work, but it would tightly couple the product model to a single provider.

### Introduce explicit identity, session, and API-key storage
The application will persist at least four auth-oriented record types: `users`, `user_identities`, `web_sessions`, and `api_keys`.

Why this over alternatives:
- It creates a stable internal user ID that all product data can reference.
- It separates browser-session semantics from programmatic-access semantics.
- It supports revocation, auditing, and future account-linking without reworking the schema later.

Alternative considered:
- Encoding the entire session in client cookies without server-side records would reduce storage needs, but it weakens revocation and session lifecycle control.

### Treat the API server as the product API for both humans and machines
`apps/api-server` will remain the durable application API. The browser will reach it through the SvelteKit BFF, while MCP and other programmatic clients will authenticate directly to it with API keys.

Why this over alternatives:
- The API server already exists as a separate workspace and is expected to serve MCP in the future.
- It avoids baking product logic into the web app's server layer.
- It gives the product one authorization boundary for both interactive and programmatic usage.

Alternative considered:
- Absorbing product endpoints into SvelteKit would simplify the short term, but it would work against the stated requirement that the API remain independently consumable.

### Use distinct auth mechanisms for browser, first-party server, and programmatic clients
The system will use:
- Cognito-backed server auth to establish browser sessions
- Cookie-backed web sessions between browser and SvelteKit
- First-party service authentication between SvelteKit and the API server
- User-owned API keys between MCP clients and the API server

Why this over alternatives:
- Each caller class has different security and UX requirements.
- It avoids overloading Cognito tokens as the universal credential for every channel.
- It keeps programmatic access stable even if browser auth and IdP choices evolve.

Alternative considered:
- Passing browser-issued Cognito access tokens all the way through to the API would be simpler initially, but it defeats the purpose of the BFF and keeps the wrong long-term boundary.

### Resolve all API authorization into a shared internal auth context
The API server will normalize authenticated requests into a single internal auth context that includes caller type, auth method, internal user ID where applicable, and granted scopes.

Why this over alternatives:
- It lets browser-originated requests and API-key requests share authorization code paths.
- It makes later additions such as service roles, key scopes, or admin tooling easier to layer in.

Alternative considered:
- Handling web and API-key auth in separate API stacks would reduce immediate complexity per path but would duplicate product authorization logic.

## Risks / Trade-offs

- [Server-backed web hosting is a bigger platform shift than auth-only changes] -> Mitigation: migrate in phases, starting with SvelteKit runtime hosting and one protected route before rebuilding the full auth journey.
- [Introducing persistence early adds operational overhead] -> Mitigation: keep the initial auth schema small and focused on `users`, `user_identities`, `web_sessions`, and `api_keys`.
- [Service-to-service trust between the web app and API can become a weak point if underspecified] -> Mitigation: require an explicit internal auth mechanism and reject user-context headers unless the caller is a trusted first-party service.
- [API keys increase blast radius if leaked] -> Mitigation: store only key prefixes and secret hashes, show raw keys once, support revocation, and record usage metadata.
- [Supporting custom auth UX increases the number of edge cases the product owns] -> Mitigation: design explicit flows for login, logout, verification, recovery, and challenge states rather than treating them as generic error conditions.
- [Keeping Cognito while abstracting identity adds some duplication] -> Mitigation: keep Cognito limited to provider authentication and keep product identity resolution in one place.

## Migration Plan

1. Add persistence and schema support for internal users, provider identities, web sessions, and API keys.
2. Convert `apps/web` from static hosting to a server-backed SvelteKit deployment and add cookie/session plumbing plus route protection.
3. Replace browser-owned OIDC flows with server-mediated Cognito auth flows that resolve into internal users and web sessions.
4. Add first-party service authentication from `apps/web` to `apps/api-server` and move browser-originated product API access behind the BFF.
5. Add authenticated API-key management in the web app and API-key validation in the API server for direct programmatic access.
6. Remove obsolete browser token handling, JWT-authorizer assumptions, and static-hosting-specific auth configuration from the web and platform layers.

Rollback strategy:
- Revert the web app to the previous static-hosting deployment shape.
- Re-enable the browser-owned OIDC flow and direct bearer-token API access.
- Disable internal session and API-key enforcement paths if the rollout must be reversed.

## Open Questions

- Which persistence technology will hold auth records in the first implementation pass.
- Which internal service-auth mechanism best fits the platform deployment for `apps/web` to `apps/api-server`.
- Whether the initial API-key model needs scopes immediately or can start with full-user-access semantics plus future narrowing.
- Which account-recovery and challenge flows from Cognito need to be in the first shipped custom UX slice.
