import { App } from "aws-cdk-lib";
import { HelloWorldStack } from "./hello-world-stack.js";

const app = new App();

new HelloWorldStack(app, "FieryTrinityHelloWorld", {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION
  }
});
