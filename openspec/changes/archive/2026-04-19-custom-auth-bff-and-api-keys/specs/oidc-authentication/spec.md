## ADDED Requirements

### Requirement: Web application SHALL authenticate users through a server-mediated Cognito flow
The web application SHALL authenticate human users through a server-mediated flow that uses Amazon Cognito as the initial identity provider and resolves successful authentication into an application-owned web session.

#### Scenario: Unauthenticated user begins sign-in
- **WHEN** a user reaches the product without a valid authenticated web session
- **THEN** the web application presents the custom sign-in experience and initiates the configured server-mediated provider authentication flow

#### Scenario: Successful provider authentication establishes an application session
- **WHEN** the provider authentication completes successfully
- **THEN** the web application resolves the user into the internal identity model and establishes an authenticated web session

### Requirement: Web application SHALL store browser auth state in secure server-owned sessions
The web application SHALL keep browser auth state in secure server-owned session records and session cookies rather than in browser-held provider tokens.

#### Scenario: Authenticated user refreshes an application page
- **WHEN** an authenticated user reloads the web application with a valid session cookie
- **THEN** the application restores the authenticated session without requiring a new provider login

#### Scenario: Browser lacks a valid authenticated session
- **WHEN** the browser presents no valid authenticated session to the web application
- **THEN** the application treats the user as signed out even if stale browser state remains outside the session mechanism

## MODIFIED Requirements

### Requirement: SPA SHALL expose authenticated identity context
The web application SHALL make basic authenticated identity context for the resolved internal user available to the application runtime after successful login.

#### Scenario: Authenticated UI needs user information
- **WHEN** the application has completed a successful server-mediated login flow
- **THEN** the runtime can access the internal user identity context needed to represent the signed-in user

### Requirement: SPA SHALL support logout from the authenticated session
The web application SHALL support signing the user out of the local application session and ending the active provider-backed login state required by the selected auth flow.

#### Scenario: User signs out
- **WHEN** an authenticated user initiates logout
- **THEN** the application invalidates the active web session and returns the user to the signed-out entry path

## REMOVED Requirements

### Requirement: SPA SHALL authenticate users with OIDC Authorization Code and PKCE
**Reason**: Authentication is no longer executed as a browser-owned Authorization Code with PKCE flow that hands provider tokens directly to the SPA.
**Migration**: Replace browser redirect-and-token handling with a server-mediated Cognito flow that resolves into application-owned web sessions.

### Requirement: SPA SHALL persist browser tokens in sessionStorage
**Reason**: The new auth boundary stores browser auth state in server-owned sessions instead of browser-held provider tokens.
**Migration**: Remove `sessionStorage` token persistence and use secure session cookies plus server-side session validation.
