## 1. Monorepo Foundation

- [x] 1.1 Create the root workspace configuration, package manifest, and shared TypeScript or script tooling for the monorepo
- [x] 1.2 Create the initial workspace package structure for `apps/mcp-server`, `apps/api-server`, `apps/web`, and `platform/aws`
- [x] 1.3 Add root-level commands for installing dependencies and invoking common package workflows from the repository root

## 2. Application Scaffolds

- [x] 2.1 Implement the MCP server package with a runnable hello-world capability
- [x] 2.2 Implement the API server package with a Lambda-compatible handler and local development entrypoint for `GET /greeting`
- [x] 2.3 Implement the SvelteKit SPA package with static output configuration and a basic hello-world page

## 3. AWS Platform

- [x] 3.1 Scaffold the AWS infrastructure package using a TypeScript-based IaC approach for the hello-world stack
- [x] 3.2 Provision the public API path that routes `GET /greeting` to the API server Lambda handler
- [x] 3.3 Provision S3 and CloudFront resources for static SPA hosting and expose the deployment outputs needed by the frontend

## 4. End-to-End Integration

- [x] 4.1 Wire the SPA configuration to the deployed API base URL and implement the browser fetch to `/greeting`
- [x] 4.2 Verify that the SPA renders the greeting returned by the API endpoint in local development or a representative test flow
- [x] 4.3 Document the minimal developer and deployment workflow for running each workspace package and validating the scaffold
