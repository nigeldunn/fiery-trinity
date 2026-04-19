import { App } from "aws-cdk-lib";
import { GitHubOidcStack } from "./github-oidc-stack.js";
import { HelloWorldStack } from "./hello-world-stack.js";

const app = new App();

const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION
};

new GitHubOidcStack(app, "FieryTrinityGitHubOidc", { env });
new HelloWorldStack(app, "FieryTrinityHelloWorld", { env });
