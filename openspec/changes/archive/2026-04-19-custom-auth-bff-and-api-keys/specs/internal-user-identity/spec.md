## ADDED Requirements

### Requirement: System SHALL maintain internal user records independent of external identity providers
The system SHALL persist an application-owned user record for each authenticated product user so product identity, sessions, API keys, and domain data do not depend directly on an external provider subject.

#### Scenario: First successful provider sign-in creates an internal user
- **WHEN** a human user successfully authenticates through the configured provider and no linked internal identity exists
- **THEN** the system creates a new internal user record and uses that internal user as the canonical product identity

#### Scenario: Existing provider sign-in resolves to an internal user
- **WHEN** a human user successfully authenticates through the configured provider and a linked internal identity already exists
- **THEN** the system loads the existing internal user record instead of creating a duplicate product user

### Requirement: System SHALL link provider identities to internal users
The system SHALL persist provider-specific identity links so an authenticated provider subject can be resolved to a stable internal user without making the provider identifier the canonical user key.

#### Scenario: Cognito identity is linked to an internal user
- **WHEN** the system provisions or resolves a successful Cognito-backed sign-in
- **THEN** it stores a provider identity link that associates the Cognito subject with the internal user

#### Scenario: Provider identity usage is updated
- **WHEN** an existing provider identity is used to complete a successful sign-in
- **THEN** the system updates the identity link metadata needed to record recent use of that identity

### Requirement: System SHALL maintain revocable web sessions for authenticated browser access
The system SHALL create and persist revocable web-session records that represent authenticated browser access to the product.

#### Scenario: Successful login establishes a web session
- **WHEN** a human user completes the server-mediated login flow successfully
- **THEN** the system creates a web-session record bound to the internal user and returns a session identifier through a secure browser session mechanism

#### Scenario: Session is revoked
- **WHEN** an authenticated web session is revoked or expires
- **THEN** the system no longer accepts that session as proof of authenticated browser access
