## Context

This change establishes the first working structure for a multi-package repository that will host an MCP server, an API server, AWS platform code, and a SvelteKit SPA. There is no existing application architecture to preserve, so the design should optimize for a clear baseline that can be extended later rather than for migration of legacy behavior.

The user clarified the intended deployment topology: the API will run on AWS Lambda, and the SPA will be deployed as static assets to S3 behind CloudFront. The SPA must call the API `/greeting` endpoint, which means the initial monorepo needs both isolated package boundaries and a minimal end-to-end integration path.

## Goals / Non-Goals

**Goals:**
- Create a single monorepo layout that can hold frontend, backend, MCP, and infrastructure code with shared tooling.
- Standardize on one language and package-management workflow where practical to reduce scaffold complexity.
- Define a minimal local development path for each component.
- Define a minimal cloud deployment path where the API and SPA topology matches the intended AWS shape.
- Keep each component independently replaceable as the project grows.

**Non-Goals:**
- Build production-grade authentication, authorization, persistence, or observability.
- Introduce shared domain libraries beyond what is needed for the scaffold.
- Solve multi-environment release automation beyond basic hello-world deployment entrypoints.
- Fully integrate the MCP server with the API or SPA in this first change.

## Decisions

### Use a TypeScript-first monorepo with `pnpm` workspaces
The repository will use `pnpm` workspaces at the root and keep each component in its own workspace package. This gives a lightweight monorepo structure without requiring an additional task orchestrator on day one.

Why this over alternatives:
- `pnpm` provides deterministic workspace dependency management and fast installs with minimal setup.
- A TypeScript-first baseline allows the MCP server, API server, SvelteKit app, and AWS infrastructure code to share conventions and tooling.
- Adding Turborepo or Nx now would add moving parts before the repository has enough build complexity to justify them.

### Separate the repository into application-focused packages
The initial structure should isolate concerns into dedicated workspaces such as:
- `apps/mcp-server`
- `apps/api-server`
- `apps/web`
- `platform/aws`

Why this over alternatives:
- Keeping the AWS code separate from the application runtimes makes deployment concerns explicit.
- Placing runnable applications under `apps/` keeps future shared packages or libraries easy to add without restructuring the tree.
- A flatter structure would work, but it would blur package roles as the codebase grows.

### Model the API as an AWS Lambda handler fronted by API Gateway
The API package will own a Lambda-compatible handler that serves a `GET /greeting` endpoint. The AWS platform package will define the HTTP entrypoint and connect it to the Lambda function.

Why this over alternatives:
- The deployment target was explicitly identified as Lambda.
- API Gateway plus Lambda is the smallest standard AWS path for a public HTTP endpoint.
- Running a containerized service first would add infrastructure weight and diverge from the desired topology.

### Model the SPA as a static SvelteKit build deployed to S3 and CloudFront
The web package will use SvelteKit configured for static asset output. The AWS platform package will provision an S3 bucket and CloudFront distribution for hosting and delivery.

Why this over alternatives:
- The requested hosting topology is S3 plus CloudFront.
- Static output keeps the first deployment path simple and aligns with a hello-world goal.
- A server-rendered SvelteKit deployment would require a different runtime model and more AWS resources.

### Pass the API base URL into the SPA as deployment configuration
The SPA will read a configured API base URL and call the `/greeting` endpoint from the browser. The AWS platform package should expose the deployed API URL so the web deployment can be configured consistently.

Why this over alternatives:
- Hard-coding environment-specific API URLs in the frontend would make deployment brittle.
- This keeps the initial integration simple without introducing a broader configuration service.

### Keep the MCP server independent in the first slice
The MCP server will implement a minimal hello-world capability but will not depend on the API or frontend for the initial scaffold.

Why this over alternatives:
- The user asked for hello-world implementations for each component, not for deep cross-service integration.
- Independent scaffolding reduces failure modes and keeps the first implementation focused on repository shape and basic execution paths.

## Risks / Trade-offs

- [Static SvelteKit output limits server-side features] -> Mitigation: constrain the SPA to client-side rendering and a simple API fetch for this change.
- [Lambda-first API structure can complicate local development if tightly coupled to AWS tooling] -> Mitigation: keep the API package runnable locally with a minimal local server or adapter while preserving the Lambda handler entrypoint.
- [CloudFront and S3 deployment details can become verbose relative to the hello-world goal] -> Mitigation: provision only the minimum hosting resources and expose outputs needed for validation.
- [Choosing `pnpm` and TypeScript sets repository conventions early] -> Mitigation: keep the root setup minimal so future tooling changes remain feasible.

## Migration Plan

1. Create the workspace root files and package manifests.
2. Scaffold the MCP server, API server, SvelteKit SPA, and AWS platform packages.
3. Implement local hello-world behavior for each application package.
4. Add AWS infrastructure definitions for the Lambda-backed API and the S3 plus CloudFront SPA.
5. Wire the SPA configuration to the API `/greeting` endpoint.
6. Validate local workflows and infrastructure synthesis or deployment commands.

Rollback is straightforward because this is a net-new scaffold. If a deployment-path decision proves unsuitable, the repository can retain the monorepo layout while swapping the platform package internals.

## Open Questions

- Whether the AWS platform code should use CDK, SST, or another IaC tool is still an implementation choice. The initial design assumes a TypeScript-based AWS IaC approach, with CDK as the most likely default.
- Whether the API package should include a lightweight local HTTP wrapper in addition to the Lambda handler can be finalized during implementation based on the chosen framework.
