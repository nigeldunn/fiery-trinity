import { CfnOutput, Stack } from "aws-cdk-lib";
import {
  OpenIdConnectProvider,
  PolicyDocument,
  PolicyStatement,
  Role,
  WebIdentityPrincipal
} from "aws-cdk-lib/aws-iam";

const GITHUB_OIDC_ISSUER = "https://token.actions.githubusercontent.com";
const GITHUB_AUDIENCE = "sts.amazonaws.com";

export class GitHubOidcStack extends Stack {
  constructor(scope, id, props) {
    super(scope, id, props);

    const repository =
      this.node.tryGetContext("githubRepository") || "nigeldunn/fiery-trinity";
    const allowedRefs =
      this.node.tryGetContext("githubAllowedRefs") || `repo:${repository}:*`;

    const existingProviderArn = this.node.tryGetContext("existingOidcProviderArn");
    const provider = existingProviderArn
      ? OpenIdConnectProvider.fromOpenIdConnectProviderArn(
          this,
          "GitHubOidcProvider",
          existingProviderArn
        )
      : new OpenIdConnectProvider(this, "GitHubOidcProvider", {
          url: GITHUB_OIDC_ISSUER,
          clientIds: [GITHUB_AUDIENCE]
        });

    const principal = new WebIdentityPrincipal(provider.openIdConnectProviderArn, {
      StringEquals: {
        "token.actions.githubusercontent.com:aud": GITHUB_AUDIENCE
      },
      StringLike: {
        "token.actions.githubusercontent.com:sub": allowedRefs
      }
    });

    const cdkAssumePolicy = new PolicyDocument({
      statements: [
        new PolicyStatement({
          actions: ["sts:AssumeRole"],
          resources: [`arn:aws:iam::${this.account}:role/cdk-*`]
        })
      ]
    });

    const deployRole = new Role(this, "GitHubDeployRole", {
      roleName: "FieryTrinityGitHubDeploy",
      assumedBy: principal,
      description: `GitHub Actions deploy role for ${repository}`,
      inlinePolicies: {
        AssumeCdkBootstrapRoles: cdkAssumePolicy
      }
    });

    new CfnOutput(this, "GitHubDeployRoleArn", {
      value: deployRole.roleArn,
      description: "Use as role-to-assume in aws-actions/configure-aws-credentials"
    });

    new CfnOutput(this, "GitHubOidcProviderArn", {
      value: provider.openIdConnectProviderArn
    });

    new CfnOutput(this, "GitHubAllowedRefs", {
      value: allowedRefs,
      description: "Subject pattern that can assume the deploy role"
    });
  }
}
