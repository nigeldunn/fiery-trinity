## ADDED Requirements

### Requirement: API server SHALL authenticate trusted first-party web calls
The API server SHALL accept authenticated first-party calls from the web application and resolve the effective internal user context before executing protected behavior.

#### Scenario: Trusted web application calls the API for an authenticated user
- **WHEN** the trusted web application sends a protected API request with valid first-party service authentication and valid internal user context
- **THEN** the API server executes the request as that internal user

#### Scenario: Untrusted caller attempts to assert web user context
- **WHEN** a caller sends internal user-context data without valid first-party service authentication
- **THEN** the API server rejects the request as unauthorized

### Requirement: API server SHALL normalize authenticated requests into internal auth context
The API server SHALL resolve protected requests into a shared internal auth context that identifies the caller type, authentication method, internal user, and granted scopes where applicable.

#### Scenario: Web-authenticated request reaches the API
- **WHEN** a protected request is authenticated through the trusted web application path
- **THEN** the API server creates an internal auth context that records the first-party caller and the effective internal user

#### Scenario: API-key-authenticated request reaches the API
- **WHEN** a protected request is authenticated through a valid user API key
- **THEN** the API server creates an internal auth context that records the API-key caller and the owning internal user

## MODIFIED Requirements

### Requirement: API server SHALL expose a greeting endpoint
The API server SHALL provide a `GET /greeting` endpoint that returns a successful response containing a greeting payload suitable for authenticated product clients.

#### Scenario: Authenticated client requests the greeting
- **WHEN** an authenticated client sends an HTTP GET request to `/greeting` through a trusted first-party web call or a valid user API key
- **THEN** the API responds with a successful status and a greeting payload

#### Scenario: Unauthenticated client requests the greeting
- **WHEN** a client sends an HTTP GET request to `/greeting` without accepted first-party authentication or a valid user API key
- **THEN** the API server rejects the request as unauthorized

### Requirement: API server SHALL support Lambda-oriented execution
The API server SHALL provide an entrypoint that can be deployed as an AWS runtime integration for authenticated product API behavior.

#### Scenario: Platform code references the API package
- **WHEN** the AWS platform package wires the API into the cloud deployment
- **THEN** it can reference a deployable runtime entrypoint from the API server workspace package for authenticated API routes
