## 1. Authentication foundations

- [x] 1.1 Add SPA runtime configuration for Cognito issuer, client ID, redirect URI, logout URI, and API audience or base URL settings.
- [x] 1.2 Choose and wire an OIDC client approach in `apps/web` that supports Authorization Code with PKCE and `sessionStorage` token persistence.
- [x] 1.3 Define local-development and deployed callback/logout URL conventions in the platform and project documentation.

## 2. SPA login and session handling

- [x] 2.1 Implement the browser login bootstrap so unauthenticated users are redirected into the OIDC flow before the SPA is usable.
- [x] 2.2 Implement the auth callback route and token exchange flow for Cognito sign-in.
- [x] 2.3 Implement auth state restoration from `sessionStorage`, authenticated identity context, and logout behavior.
- [x] 2.4 Update the greeting API call path to send the access token and render the authenticated response.

## 3. API and AWS platform authorization

- [x] 3.1 Update the AWS platform stack to provision or connect the Cognito configuration required by the SPA runtime.
- [x] 3.2 Attach an API Gateway HTTP API JWT authorizer to the protected API routes and configure issuer and audience values.
- [x] 3.3 Tighten API CORS to allow the SPA origin and `Authorization` header for authenticated browser requests.
- [x] 3.4 Ensure the API package and local development flow still support the protected greeting endpoint contract.

## 4. Validation and rollout readiness

- [x] 4.1 Add or update tests for SPA auth state handling and authenticated API request behavior where practical.
- [x] 4.2 Validate the full sign-in, reload, logout, and unauthorized-request flows locally or with documented manual verification steps.
- [x] 4.3 Update the README and deployment instructions for Cognito setup, SPA configuration, and protected API behavior.
