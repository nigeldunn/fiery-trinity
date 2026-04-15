## ADDED Requirements

### Requirement: AWS platform SHALL provision the greeting API path
The AWS platform code SHALL define infrastructure that exposes the API server's `GET /greeting` endpoint through a public HTTPS entrypoint backed by AWS Lambda.

#### Scenario: Infrastructure deploys the API
- **WHEN** the AWS platform stack is deployed
- **THEN** it provisions a public API entrypoint that routes `GET /greeting` requests to the API server's Lambda handler

### Requirement: AWS platform SHALL provision static SPA hosting
The AWS platform code SHALL define infrastructure that hosts the SPA as static assets in S3 and serves it through CloudFront.

#### Scenario: Infrastructure deploys the web frontend
- **WHEN** the AWS platform stack is deployed
- **THEN** it provisions an S3-backed static site and a CloudFront distribution for serving the SPA

### Requirement: AWS platform SHALL expose frontend integration configuration
The AWS platform code SHALL produce the deployed API location needed for the SPA to call the `/greeting` endpoint.

#### Scenario: Frontend deployment needs API configuration
- **WHEN** the platform deployment completes
- **THEN** the deployment outputs include the API base URL or equivalent value required by the SPA
