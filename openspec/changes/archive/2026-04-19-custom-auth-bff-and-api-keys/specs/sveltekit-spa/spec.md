## ADDED Requirements

### Requirement: Web application SHALL present custom auth routes and forms
The SvelteKit web application SHALL provide first-party routes and interactions for the user-authentication experience instead of redirecting immediately into a provider-hosted login screen.

#### Scenario: Unauthenticated user reaches the product entry
- **WHEN** a user reaches the product without a valid web session
- **THEN** the application renders the custom sign-in entry experience instead of redirecting directly to a provider-hosted page

### Requirement: Web application SHALL call the API server through same-origin backend endpoints
The SvelteKit web application SHALL handle browser-originated product API access through same-origin server endpoints or server-side loads that call the API server on behalf of the authenticated user.

#### Scenario: Authenticated browser requests product data
- **WHEN** an authenticated browser interaction needs product data from the API server
- **THEN** the web application uses its server runtime to call the API server instead of sending browser bearer tokens directly to the API

## MODIFIED Requirements

### Requirement: SPA SHALL require authentication for application access
The SvelteKit application SHALL require the user to have a valid authenticated web session before protected application experiences are accessible.

#### Scenario: User opens the SPA without an authenticated session
- **WHEN** a user navigates to a protected application entry URL without a valid authenticated web session
- **THEN** the application redirects or routes the user into the custom sign-in flow instead of rendering the protected experience

#### Scenario: User returns with a valid authenticated session
- **WHEN** a user opens the application with a valid authenticated web session
- **THEN** the application renders the protected experience without prompting for login again

## REMOVED Requirements

### Requirement: SPA SHALL call the greeting API endpoint
**Reason**: The browser no longer calls the API server directly with a user access token.
**Migration**: Move browser-facing API access behind same-origin SvelteKit server endpoints or server-side data loading that mediates calls to the API server.
