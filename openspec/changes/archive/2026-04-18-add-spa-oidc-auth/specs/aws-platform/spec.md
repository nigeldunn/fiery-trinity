## MODIFIED Requirements

### Requirement: AWS platform SHALL provision the greeting API path
The AWS platform code SHALL define infrastructure that exposes the API server's `GET /greeting` endpoint through a public HTTPS entrypoint backed by AWS Lambda and protected by a JWT authorizer.

#### Scenario: Infrastructure deploys the API
- **WHEN** the AWS platform stack is deployed
- **THEN** it provisions a public API entrypoint that routes authorized `GET /greeting` requests to the API server's Lambda handler

#### Scenario: Unauthorized request reaches the API edge
- **WHEN** a request reaches the protected API route without a JWT accepted by the configured authorizer
- **THEN** API Gateway rejects the request instead of forwarding it to the Lambda integration

### Requirement: AWS platform SHALL provision static SPA hosting
The AWS platform code SHALL define infrastructure that hosts the SPA as static assets in S3 and serves it through CloudFront while preserving support for browser redirects used by the OIDC login and callback flow.

#### Scenario: Infrastructure deploys the web frontend
- **WHEN** the AWS platform stack is deployed
- **THEN** it provisions an S3-backed static site and a CloudFront distribution for serving the SPA's authenticated entry and callback routes

### Requirement: AWS platform SHALL expose frontend integration configuration
The AWS platform code SHALL produce the deployed API location and OIDC integration settings needed for the SPA to authenticate users and call the protected API.

#### Scenario: Frontend deployment needs runtime configuration
- **WHEN** the platform deployment completes
- **THEN** the deployment outputs include the API base URL and the OIDC configuration values required by the SPA runtime

## ADDED Requirements

### Requirement: AWS platform SHALL configure authenticated browser-to-API access
The AWS platform code SHALL configure CORS and authorization settings that allow the authenticated SPA origin to call protected API routes with bearer tokens.

#### Scenario: Authenticated SPA calls the API
- **WHEN** the deployed SPA sends a cross-origin request with an `Authorization` header to a protected API route
- **THEN** the platform allows the browser preflight and enforces JWT authorization on the request
