## Context

The repository currently deploys a static SvelteKit SPA to S3 and CloudFront and exposes a public Lambda-backed HTTP API through API Gateway. The frontend is fully public, the API is publicly callable, and no authentication or identity model exists in the runtime or infrastructure.

This change introduces the first authentication boundary for the system. The user has selected a browser-only OIDC model rather than a backend-for-frontend session model, which preserves the static SPA deployment shape while requiring the browser, API Gateway, and AWS platform code to coordinate on token handling and validation. The chosen provider target is Amazon Cognito because it aligns with the existing AWS-first deployment model and works cleanly with API Gateway HTTP API JWT authorizers.

## Goals / Non-Goals

**Goals:**
- Preserve static SPA hosting while requiring authentication before the application is usable.
- Use OIDC Authorization Code with PKCE for browser sign-in.
- Store tokens in `sessionStorage` so the session survives reloads in a tab but does not persist indefinitely.
- Protect API routes with API Gateway JWT authorization instead of custom Lambda-side token validation.
- Expose simple identity claims to the SPA for basic authenticated user context.
- Keep the design extensible for later roles and scopes without implementing them now.

**Non-Goals:**
- Introduce a backend-for-frontend, cookie session layer, or server-side rendering requirement.
- Implement role-based authorization, custom scopes, or fine-grained permission checks.
- Support multiple identity providers in this change.
- Build advanced account management, user provisioning workflows, or admin experiences.
- Redesign the application beyond the minimum UI and runtime changes needed to enforce login.

## Decisions

### Use Amazon Cognito as the OIDC provider
The system will target Amazon Cognito user pools for OIDC sign-in and token issuance.

Why this over alternatives:
- The platform is already AWS-centric, so Cognito reduces infrastructure sprawl and configuration mismatch.
- API Gateway HTTP API JWT authorizers accept a standard issuer and audience configuration that maps naturally to Cognito-issued tokens.
- Cognito provides a managed hosted sign-in experience suitable for a first secure baseline.

Alternative considered:
- Auth0 offers a polished developer experience and strong API authorization features, but it introduces an additional external platform without solving a problem the current repo shape has yet.

### Keep the SPA static and implement browser-only Authorization Code with PKCE
The SPA will remain a static SvelteKit build and perform the full OIDC redirect and code exchange flow in the browser using a public client.

Why this over alternatives:
- It preserves the repository's current deployment model and avoids adding a new server runtime solely for session management.
- PKCE is the correct OAuth pattern for browser-based public clients.
- The application is still small enough that a simple browser-side model is easier to reason about than a hybrid auth boundary.

Alternative considered:
- A backend-for-frontend with secure HTTP-only cookies would reduce browser token exposure, but it would require abandoning the current pure-static frontend model.

### Store tokens in `sessionStorage`
The browser auth layer will persist tokens in `sessionStorage` rather than in memory only or in `localStorage`.

Why this over alternatives:
- It survives refreshes in the active tab, which improves usability over pure in-memory storage.
- It limits persistence compared with `localStorage`, reducing the risk of long-lived browser residue across restarts.
- The user explicitly prefers this trade-off.

Alternative considered:
- In-memory storage offers a smaller persistence window but would create a more brittle experience on reload.
- `localStorage` would improve convenience but increases exposure if XSS occurs.

### Gate the entire SPA behind authentication
The application will require authentication before the main SPA experience is accessible.

Why this over alternatives:
- It establishes a clear security posture with a single entry condition instead of a mixed anonymous/authenticated experience.
- It simplifies route handling for the first auth-enabled version of the product.

Alternative considered:
- Partially public routes would reduce login friction, but they add policy complexity that is unnecessary for this first cut.

### Use API Gateway JWT authorizers as the API authorization boundary
API Gateway will validate JWTs before invoking the Lambda-backed API routes.

Why this over alternatives:
- It keeps token verification logic out of the application handler.
- It centralizes the authorization decision at the HTTP boundary.
- It leaves room for future route-level scope checks without redesigning the API structure.

Alternative considered:
- Lambda-side JWT validation provides more custom control, but it adds code and security-sensitive logic before the project needs it.

### Start with identity claims only and defer roles/scopes
The system will consume authenticated identity claims such as subject and user profile information, but it will not enforce authorization scopes or roles in this change.

Why this over alternatives:
- It keeps the first auth slice small and tractable.
- It allows future authorization work to build on the established issuer, audience, and token plumbing.

Alternative considered:
- Adding scopes now would make the API authorizer and provider setup more complete, but it would also widen the scope beyond the user's immediate goal.

## Risks / Trade-offs

- [Browser-held tokens increase the impact of XSS] -> Mitigation: keep token handling minimal, avoid unnecessary persistence, and prefer a narrowly scoped auth state implementation.
- [Whole-app login gating raises friction for local development and demos] -> Mitigation: document local redirect URIs clearly and keep the login bootstrap path deterministic.
- [API Gateway JWT authorization depends on correct issuer and audience configuration] -> Mitigation: model these values explicitly in platform outputs and environment configuration rather than hard-coding them in multiple places.
- [Cognito hosted login UX may be less flexible than a dedicated identity platform] -> Mitigation: keep the integration provider-agnostic at the SPA client boundary where practical so a future provider swap remains possible.
- [Deferring scopes may encourage accidental use of ID tokens where access tokens are intended] -> Mitigation: design the frontend and API contract around access-token-based API calls from the start.

## Migration Plan

1. Add configuration surfaces for Cognito issuer, client ID, redirect URI, logout URI, and API audience in the SPA and deployment flow.
2. Implement the browser auth flow, callback handling, session restoration, and whole-app login gate in the SPA.
3. Add authenticated API request handling in the SPA and keep identity claims available for display or runtime checks.
4. Update the AWS platform stack to provision or connect Cognito settings, tighten CORS, and attach a JWT authorizer to protected API routes.
5. Validate local development sign-in, deployed sign-in, logout behavior, and authenticated API access.

Rollback strategy:
- Remove the SPA auth gate and browser auth client.
- Detach the API Gateway JWT authorizer and restore the public API route if necessary.
- Revert the Cognito-specific deployment configuration and outputs.

## Open Questions

- Whether Cognito resources will be fully provisioned by the AWS platform package or initially referenced from pre-existing environment configuration.
- Whether the API should expose any unauthenticated health or metadata endpoint in addition to the authenticated application endpoints.
- Which exact browser OIDC client library best fits SvelteKit without coupling the app too tightly to a provider SDK.
