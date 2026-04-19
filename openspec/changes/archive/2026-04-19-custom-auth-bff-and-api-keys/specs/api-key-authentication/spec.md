## ADDED Requirements

### Requirement: System SHALL issue user-owned API keys for programmatic access
The system SHALL allow an authenticated internal user to create API keys that can later authenticate direct programmatic calls to the API server.

#### Scenario: Authenticated user creates an API key
- **WHEN** an authenticated user requests a new API key from the web application
- **THEN** the system creates an API-key record owned by that internal user and returns the raw key value exactly once

#### Scenario: API key metadata remains visible after creation
- **WHEN** an authenticated user views their API keys after the raw key was issued
- **THEN** the system shows non-secret metadata for each key without exposing the raw key secret again

### Requirement: System SHALL store API keys in a non-recoverable form
The system SHALL persist API keys in a form that supports lookup and verification without storing the raw key secret.

#### Scenario: API key is persisted
- **WHEN** the system stores a newly created API key
- **THEN** it stores a lookup-safe identifier and a one-way verification representation instead of the full raw key value

### Requirement: API server SHALL authenticate programmatic clients with user API keys
The API server SHALL accept valid user-owned API keys as proof of programmatic authentication and resolve the owning internal user before executing protected behavior.

#### Scenario: Valid API key authenticates an API request
- **WHEN** a client sends a protected API request with a valid non-revoked API key
- **THEN** the API server authenticates the request as the internal user that owns the key

#### Scenario: Revoked or invalid API key is rejected
- **WHEN** a client sends a protected API request with a missing, invalid, expired, or revoked API key
- **THEN** the API server rejects the request as unauthorized

### Requirement: System SHALL support API key revocation
The system SHALL let an authenticated user revoke a previously issued API key so it can no longer be used for programmatic access.

#### Scenario: User revokes an API key
- **WHEN** an authenticated user revokes one of their issued API keys
- **THEN** the system marks the key unusable for future authentication attempts
