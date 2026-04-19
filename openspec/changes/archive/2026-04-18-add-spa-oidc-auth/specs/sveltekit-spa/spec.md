## ADDED Requirements

### Requirement: SPA SHALL require authentication for application access
The SvelteKit SPA SHALL require the user to be authenticated before the main application experience is accessible.

#### Scenario: User opens the SPA without an authenticated session
- **WHEN** a user navigates to the SPA entry URL without a restorable authenticated session
- **THEN** the application initiates the login flow instead of rendering the application experience

#### Scenario: User returns with a valid authenticated session
- **WHEN** a user opens the SPA with a valid restorable authenticated session
- **THEN** the application renders the authenticated SPA experience without prompting for login again

## REMOVED Requirements

### Requirement: SPA SHALL render a hello-world page
**Reason**: The SPA is no longer a public hello-world surface and now requires authenticated access before rendering the application experience.
**Migration**: Replace public hello-world assumptions with the authenticated application entry flow and callback handling.

## MODIFIED Requirements

### Requirement: SPA SHALL call the greeting API endpoint
The SvelteKit SPA SHALL request the API server's `/greeting` endpoint from the browser using the authenticated user's access token and render the returned greeting.

#### Scenario: Authenticated browser fetches the greeting
- **WHEN** the SPA has an authenticated browser session and the API base URL is configured
- **THEN** the SPA sends an authenticated request to `/greeting` and displays the greeting response to the user
