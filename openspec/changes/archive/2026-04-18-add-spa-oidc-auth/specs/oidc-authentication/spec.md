## ADDED Requirements

### Requirement: SPA SHALL authenticate users with OIDC Authorization Code and PKCE
The system SHALL authenticate browser users through an OpenID Connect Authorization Code flow with PKCE using Amazon Cognito as the initial provider target.

#### Scenario: Unauthenticated user enters the application
- **WHEN** a user opens the SPA without a valid authenticated session
- **THEN** the application redirects the user to the configured OIDC sign-in experience before granting access to the app

#### Scenario: Provider redirects back with an authorization code
- **WHEN** the OIDC provider redirects the browser back to the configured callback URL with a valid authorization code
- **THEN** the SPA exchanges the code for tokens and establishes an authenticated browser session

### Requirement: SPA SHALL persist browser tokens in sessionStorage
The SPA SHALL store the browser authentication tokens in `sessionStorage` so the authenticated session survives page reloads in the active tab.

#### Scenario: User refreshes an authenticated page
- **WHEN** an authenticated user reloads the SPA in the same browser tab
- **THEN** the application restores the authenticated session from `sessionStorage` without requiring a new login

#### Scenario: Browser session ends
- **WHEN** the user closes the browser session that owns the active tab state
- **THEN** the stored authentication tokens are no longer available to the application

### Requirement: SPA SHALL expose authenticated identity context
The SPA SHALL make basic authenticated identity claims available to the application runtime after successful login.

#### Scenario: Authenticated UI needs user information
- **WHEN** the application has completed a successful OIDC login flow
- **THEN** the runtime can access basic identity claims needed to represent the signed-in user

### Requirement: SPA SHALL support logout from the authenticated session
The SPA SHALL support signing the user out of the local browser session and the configured OIDC provider session.

#### Scenario: User signs out
- **WHEN** an authenticated user initiates logout
- **THEN** the application clears its stored tokens and redirects through the configured provider logout flow before returning the user to the signed-out entry path
