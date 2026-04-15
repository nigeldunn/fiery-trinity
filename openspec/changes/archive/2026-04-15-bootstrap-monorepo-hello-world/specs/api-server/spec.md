## ADDED Requirements

### Requirement: API server SHALL expose a greeting endpoint
The API server SHALL provide a `GET /greeting` endpoint that returns a successful response containing a greeting payload suitable for browser consumption.

#### Scenario: Browser-compatible client requests the greeting
- **WHEN** a client sends an HTTP GET request to `/greeting`
- **THEN** the API responds with a successful status and a greeting payload

### Requirement: API server SHALL support Lambda-oriented execution
The API server SHALL provide an entrypoint that can be deployed as an AWS Lambda function for the greeting endpoint.

#### Scenario: Platform code references the API package
- **WHEN** the AWS platform package wires the API into the cloud deployment
- **THEN** it can reference a Lambda-compatible handler from the API server workspace package
