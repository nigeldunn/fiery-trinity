import path from "node:path";
import { fileURLToPath } from "node:url";
import { CfnOutput, Duration, RemovalPolicy, Stack } from "aws-cdk-lib";
import { HttpApi, CorsHttpMethod, HttpMethod } from "aws-cdk-lib/aws-apigatewayv2";
import { HttpLambdaIntegration } from "aws-cdk-lib/aws-apigatewayv2-integrations";
import { Distribution, OriginProtocolPolicy, ViewerProtocolPolicy } from "aws-cdk-lib/aws-cloudfront";
import { BucketDeployment, Source } from "aws-cdk-lib/aws-s3-deployment";
import { Runtime } from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import { BlockPublicAccess, Bucket } from "aws-cdk-lib/aws-s3";
import { HttpOrigin } from "aws-cdk-lib/aws-cloudfront-origins";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repositoryRoot = path.resolve(__dirname, "../../..");
const apiHandlerEntry = path.join(repositoryRoot, "apps/api-server/src/handler.js");
const webBuildDirectory = path.join(repositoryRoot, "apps/web/build");

export class HelloWorldStack extends Stack {
  constructor(scope, id, props) {
    super(scope, id, props);

    const greetingHandler = new NodejsFunction(this, "GreetingHandler", {
      entry: apiHandlerEntry,
      handler: "handler",
      runtime: Runtime.NODEJS_22_X,
      timeout: Duration.seconds(10)
    });

    const api = new HttpApi(this, "GreetingApi", {
      corsPreflight: {
        allowHeaders: ["content-type"],
        allowMethods: [CorsHttpMethod.GET],
        allowOrigins: ["*"]
      }
    });

    api.addRoutes({
      path: "/greeting",
      methods: [HttpMethod.GET],
      integration: new HttpLambdaIntegration("GreetingIntegration", greetingHandler)
    });

    const websiteBucket = new Bucket(this, "WebsiteBucket", {
      autoDeleteObjects: true,
      blockPublicAccess: new BlockPublicAccess({
        blockPublicAcls: true,
        ignorePublicAcls: true,
        blockPublicPolicy: false,
        restrictPublicBuckets: false
      }),
      publicReadAccess: true,
      removalPolicy: RemovalPolicy.DESTROY,
      websiteErrorDocument: "index.html",
      websiteIndexDocument: "index.html"
    });

    const distribution = new Distribution(this, "WebsiteDistribution", {
      defaultRootObject: "index.html",
      defaultBehavior: {
        origin: new HttpOrigin(websiteBucket.bucketWebsiteDomainName, {
          protocolPolicy: OriginProtocolPolicy.HTTP_ONLY
        }),
        viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS
      },
      errorResponses: [
        {
          httpStatus: 403,
          responseHttpStatus: 200,
          responsePagePath: "/index.html"
        },
        {
          httpStatus: 404,
          responseHttpStatus: 200,
          responsePagePath: "/index.html"
        }
      ]
    });

    new BucketDeployment(this, "WebsiteDeployment", {
      sources: [Source.asset(webBuildDirectory)],
      destinationBucket: websiteBucket,
      distribution,
      distributionPaths: ["/*"]
    });

    new CfnOutput(this, "ApiBaseUrl", {
      value: api.apiEndpoint
    });

    new CfnOutput(this, "GreetingEndpointUrl", {
      value: `${api.apiEndpoint}greeting`
    });

    new CfnOutput(this, "SpaUrl", {
      value: `https://${distribution.domainName}`
    });
  }
}
