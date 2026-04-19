## ADDED Requirements

### Requirement: AWS platform SHALL provision state needed for application-owned auth
The AWS platform code SHALL provision or connect the runtime configuration and persistence dependencies required for internal users, web sessions, and API-key authentication.

#### Scenario: Infrastructure deploys auth persistence and configuration
- **WHEN** the AWS platform stack is deployed for the application-owned auth model
- **THEN** it provisions or references the storage and configuration required by the web application and API server to manage internal users, sessions, and API keys

### Requirement: AWS platform SHALL support trusted first-party web-to-API calls
The AWS platform code SHALL provision the web and API runtimes so the first-party web application can authenticate to the API server through an internal service-auth mechanism.

#### Scenario: Web application calls the API in production
- **WHEN** the deployed web application sends an authenticated first-party request to the deployed API server
- **THEN** the platform supports the configured service-auth mechanism required for the API to trust the caller

## MODIFIED Requirements

### Requirement: AWS platform SHALL provision the greeting API path
The AWS platform code SHALL define infrastructure that exposes the API server's `GET /greeting` endpoint through a deployed application API entrypoint that supports first-party web access and direct programmatic authentication.

#### Scenario: Infrastructure deploys the API
- **WHEN** the AWS platform stack is deployed
- **THEN** it provisions an API entrypoint that routes authenticated `GET /greeting` requests to the API server runtime

#### Scenario: Unauthorized request reaches the API edge
- **WHEN** a request reaches the protected API route without accepted application authentication
- **THEN** the deployed system rejects the request instead of executing the protected API behavior

### Requirement: AWS platform SHALL provision static SPA hosting
The AWS platform code SHALL define infrastructure that hosts the SvelteKit web application as a deployed runtime capable of serving protected application routes and auth interactions.

#### Scenario: Infrastructure deploys the web frontend
- **WHEN** the AWS platform stack is deployed
- **THEN** it provisions the runtime and edge configuration needed to serve the web application and its authenticated routes

### Requirement: AWS platform SHALL expose frontend integration configuration
The AWS platform code SHALL produce the deployment configuration needed for the web application and API server to integrate with Cognito, internal auth persistence, and first-party service authentication.

#### Scenario: Application deployment needs runtime configuration
- **WHEN** the platform deployment completes
- **THEN** the deployment outputs or connected configuration include the values required by the web application and API server runtime

## REMOVED Requirements

### Requirement: AWS platform SHALL configure authenticated browser-to-API access
**Reason**: The browser no longer calls the API server cross-origin with bearer tokens after the web application becomes the backend-for-frontend.
**Migration**: Replace browser-oriented CORS and JWT-authorizer assumptions with same-origin web access and first-party web-to-API authentication.
