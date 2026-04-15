## ADDED Requirements

### Requirement: SPA SHALL render a hello-world page
The SvelteKit SPA SHALL render a basic page that can be built and served as static assets.

#### Scenario: User loads the deployed SPA
- **WHEN** a user opens the SPA in a browser
- **THEN** the application renders a basic hello-world interface without requiring server-side rendering

### Requirement: SPA SHALL call the greeting API endpoint
The SvelteKit SPA SHALL request the API server's `/greeting` endpoint from the browser and render the returned greeting.

#### Scenario: Browser fetches the greeting
- **WHEN** the SPA is configured with the API base URL and the page loads
- **THEN** the SPA sends a request to `/greeting` and displays the greeting response to the user
