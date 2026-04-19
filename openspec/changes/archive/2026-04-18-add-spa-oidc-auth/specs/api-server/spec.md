## MODIFIED Requirements

### Requirement: API server SHALL expose a greeting endpoint
The API server SHALL provide a `GET /greeting` endpoint that returns a successful response containing a greeting payload suitable for authenticated browser consumption.

#### Scenario: Authenticated client requests the greeting
- **WHEN** an authenticated client sends an HTTP GET request to `/greeting` with a JWT accepted by the platform authorizer
- **THEN** the API responds with a successful status and a greeting payload

#### Scenario: Unauthenticated client requests the greeting
- **WHEN** a client sends an HTTP GET request to `/greeting` without a JWT accepted by the platform authorizer
- **THEN** the platform denies the request before the greeting handler is invoked

### Requirement: API server SHALL support Lambda-oriented execution
The API server SHALL provide an entrypoint that can be deployed as an AWS Lambda function for the authenticated greeting endpoint.

#### Scenario: Platform code references the API package
- **WHEN** the AWS platform package wires the API into the cloud deployment
- **THEN** it can reference a Lambda-compatible handler from the API server workspace package for the authorized route
