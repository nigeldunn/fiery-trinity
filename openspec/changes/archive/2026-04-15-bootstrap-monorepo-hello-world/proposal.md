## Why

The repository needs a consistent monorepo foundation before the MCP server, Lambda-backed API, AWS platform code, and SvelteKit SPA can evolve independently. Establishing a minimal "hello world" slice now gives the project a stable workspace layout, deployment shape, and integration path that later features can extend without reworking the baseline.

## What Changes

- Create a monorepo workspace layout with shared package management, root scripts, and component-level directories.
- Add a minimal MCP server package that exposes at least one hello-world capability.
- Add a minimal API package intended for AWS Lambda hosting and serving a `/greeting` endpoint.
- Add AWS platform code that provisions the baseline infrastructure for the Lambda API plus SPA hosting on S3 and CloudFront.
- Add a SvelteKit SPA that renders a basic page, is deployable as static assets, and calls the API `/greeting` endpoint.
- Standardize local development workflows so each component can be installed, run, and validated from the monorepo.

## Capabilities

### New Capabilities
- `monorepo-workspace`: Defines the root workspace structure, package management, and shared developer scripts for all components.
- `mcp-server`: Defines the minimal MCP server package and its initial hello-world tool or resource behavior.
- `api-server`: Defines the minimal Lambda-oriented HTTP API service and its `/greeting` endpoint behavior.
- `aws-platform`: Defines the baseline AWS infrastructure package for Lambda API delivery and SPA hosting on S3 plus CloudFront.
- `sveltekit-spa`: Defines the SvelteKit SPA package, static deployment expectations, and its integration with the API `/greeting` endpoint.

### Modified Capabilities
- None.

## Impact

- Adds new application and infrastructure packages under the monorepo.
- Establishes shared root-level tooling and scripts across frontend, backend, MCP, and platform code.
- Introduces initial dependencies for Lambda packaging, SvelteKit static output, and AWS infrastructure definitions.
- Creates a concrete integration path between the deployed SPA and the deployed API.
