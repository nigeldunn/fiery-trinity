import path from "node:path";
import { fileURLToPath } from "node:url";
import { CfnOutput, Duration, RemovalPolicy, Stack } from "aws-cdk-lib";
import { HttpApi, HttpMethod } from "aws-cdk-lib/aws-apigatewayv2";
import { HttpLambdaIntegration } from "aws-cdk-lib/aws-apigatewayv2-integrations";
import {
  AllowedMethods,
  CachePolicy,
  CachedMethods,
  Distribution,
  OriginRequestPolicy,
  ViewerProtocolPolicy
} from "aws-cdk-lib/aws-cloudfront";
import { AccountRecovery, UserPool, VerificationEmailStyle } from "aws-cdk-lib/aws-cognito";
import { AttributeType, BillingMode, Table } from "aws-cdk-lib/aws-dynamodb";
import {
  Architecture,
  Code,
  Function as LambdaFunction,
  FunctionUrlAuthType,
  LayerVersion,
  Runtime
} from "aws-cdk-lib/aws-lambda";
import { Secret } from "aws-cdk-lib/aws-secretsmanager";
import { FunctionUrlOrigin } from "aws-cdk-lib/aws-cloudfront-origins";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repositoryRoot = path.resolve(__dirname, "../../..");
const apiPackageDirectory = path.join(repositoryRoot, "apps/api-server");
const apiBuildDirectory = path.join(apiPackageDirectory, "dist");
const webPackageDirectory = path.join(repositoryRoot, "apps/web");
const lambdaWebAdapterLayerVersion = 25;
const lambdaWebAdapterPublisherAccount = "753240598075";
const lambdaWebAdapterLayerName = "LambdaAdapterLayerArm64";

export class HelloWorldStack extends Stack {
  constructor(scope, id, props) {
    super(scope, id, props);

    const lambdaWebAdapterLayer = LayerVersion.fromLayerVersionArn(
      this,
      "LambdaWebAdapterLayer",
      `arn:${Stack.of(this).partition}:lambda:${Stack.of(this).region}:${lambdaWebAdapterPublisherAccount}:layer:${lambdaWebAdapterLayerName}:${lambdaWebAdapterLayerVersion}`
    );

    const usersTable = new Table(this, "AuthUsersTable", {
      partitionKey: {
        name: "id",
        type: AttributeType.STRING
      },
      billingMode: BillingMode.PAY_PER_REQUEST,
      removalPolicy: RemovalPolicy.DESTROY
    });

    const identitiesTable = new Table(this, "AuthIdentitiesTable", {
      partitionKey: {
        name: "id",
        type: AttributeType.STRING
      },
      billingMode: BillingMode.PAY_PER_REQUEST,
      removalPolicy: RemovalPolicy.DESTROY
    });

    const sessionsTable = new Table(this, "AuthSessionsTable", {
      partitionKey: {
        name: "id",
        type: AttributeType.STRING
      },
      billingMode: BillingMode.PAY_PER_REQUEST,
      removalPolicy: RemovalPolicy.DESTROY
    });

    const apiKeysTable = new Table(this, "AuthApiKeysTable", {
      partitionKey: {
        name: "key_prefix",
        type: AttributeType.STRING
      },
      billingMode: BillingMode.PAY_PER_REQUEST,
      removalPolicy: RemovalPolicy.DESTROY
    });

    apiKeysTable.addGlobalSecondaryIndex({
      indexName: "user_id-created_at-index",
      partitionKey: {
        name: "user_id",
        type: AttributeType.STRING
      },
      sortKey: {
        name: "created_at",
        type: AttributeType.STRING
      }
    });

    const internalApiTokenSecret = new Secret(this, "InternalApiTokenSecret", {
      generateSecretString: {
        excludePunctuation: true,
        passwordLength: 48
      }
    });

    const greetingHandler = new LambdaFunction(this, "GreetingHandler", {
      code: Code.fromAsset(apiBuildDirectory),
      handler: "handler.handler",
      architecture: Architecture.ARM_64,
      runtime: Runtime.NODEJS_22_X,
      timeout: Duration.seconds(10),
      environment: {
        AUTH_STORE_DRIVER: "dynamodb",
        AUTH_USERS_TABLE: usersTable.tableName,
        AUTH_IDENTITIES_TABLE: identitiesTable.tableName,
        AUTH_SESSIONS_TABLE: sessionsTable.tableName,
        AUTH_API_KEYS_TABLE: apiKeysTable.tableName,
        INTERNAL_API_TOKEN: internalApiTokenSecret.secretValue.toString(),
        AWS_NODEJS_CONNECTION_REUSE_ENABLED: "1"
      }
    });

    const userPool = new UserPool(this, "SpaUserPool", {
      selfSignUpEnabled: true,
      signInAliases: {
        email: true
      },
      autoVerify: {
        email: true
      },
      accountRecovery: AccountRecovery.EMAIL_ONLY,
      removalPolicy: RemovalPolicy.DESTROY,
      userVerification: {
        emailStyle: VerificationEmailStyle.CODE
      }
    });

    const userPoolClient = userPool.addClient("SpaUserPoolClient", {
      authFlows: {
        userPassword: true
      },
      disableOAuth: true,
      generateSecret: false
    });

    const api = new HttpApi(this, "GreetingApi");

    const webFunction = new LambdaFunction(this, "WebAppFunction", {
      code: Code.fromAsset(webPackageDirectory, {
        exclude: [".env", ".svelte-kit", "src", "node_modules", "vite.config.ts", "tsconfig.json"]
      }),
      handler: "run.sh",
      architecture: Architecture.ARM_64,
      runtime: Runtime.NODEJS_22_X,
      timeout: Duration.seconds(15),
      memorySize: 1024,
      layers: [lambdaWebAdapterLayer],
      environment: {
        AWS_LAMBDA_EXEC_WRAPPER: "/opt/bootstrap",
        PORT: "8080",
        AWS_LWA_PORT: "8080",
        AWS_LWA_READINESS_CHECK_PATH: "/login",
        AUTH_STORE_DRIVER: "dynamodb",
        AUTH_USERS_TABLE: usersTable.tableName,
        AUTH_IDENTITIES_TABLE: identitiesTable.tableName,
        AUTH_SESSIONS_TABLE: sessionsTable.tableName,
        AUTH_API_KEYS_TABLE: apiKeysTable.tableName,
        COGNITO_ISSUER: userPool.userPoolProviderUrl,
        COGNITO_CLIENT_ID: userPoolClient.userPoolClientId,
        API_SERVER_BASE_URL: api.apiEndpoint,
        INTERNAL_API_TOKEN: internalApiTokenSecret.secretValue.toString(),
        AWS_NODEJS_CONNECTION_REUSE_ENABLED: "1"
      }
    });

    usersTable.grantReadWriteData(greetingHandler);
    identitiesTable.grantReadWriteData(greetingHandler);
    sessionsTable.grantReadWriteData(greetingHandler);
    apiKeysTable.grantReadWriteData(greetingHandler);

    usersTable.grantReadWriteData(webFunction);
    identitiesTable.grantReadWriteData(webFunction);
    sessionsTable.grantReadWriteData(webFunction);
    apiKeysTable.grantReadWriteData(webFunction);

    const webFunctionUrl = webFunction.addFunctionUrl({
      authType: FunctionUrlAuthType.NONE
    });

    const distribution = new Distribution(this, "WebsiteDistribution", {
      defaultBehavior: {
        origin: new FunctionUrlOrigin(webFunctionUrl),
        viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        allowedMethods: AllowedMethods.ALLOW_ALL,
        cachedMethods: CachedMethods.CACHE_GET_HEAD_OPTIONS,
        cachePolicy: CachePolicy.CACHING_DISABLED,
        originRequestPolicy: OriginRequestPolicy.ALL_VIEWER_EXCEPT_HOST_HEADER
      }
    });

    const webBaseUrl = `https://${distribution.domainName}`;

    api.addRoutes({
      path: "/greeting",
      methods: [HttpMethod.GET],
      integration: new HttpLambdaIntegration("GreetingIntegration", greetingHandler)
    });

    new CfnOutput(this, "ApiBaseUrl", {
      value: api.apiEndpoint
    });

    new CfnOutput(this, "GreetingEndpointUrl", {
      value: `${api.apiEndpoint}/greeting`
    });

    new CfnOutput(this, "WebUrl", {
      value: webBaseUrl
    });

    new CfnOutput(this, "CognitoIssuer", {
      value: userPool.userPoolProviderUrl
    });

    new CfnOutput(this, "CognitoClientId", {
      value: userPoolClient.userPoolClientId
    });

    new CfnOutput(this, "AuthUsersTableName", {
      value: usersTable.tableName
    });

    new CfnOutput(this, "AuthIdentitiesTableName", {
      value: identitiesTable.tableName
    });

    new CfnOutput(this, "AuthSessionsTableName", {
      value: sessionsTable.tableName
    });

    new CfnOutput(this, "AuthApiKeysTableName", {
      value: apiKeysTable.tableName
    });
  }
}
