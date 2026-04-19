import {
  CreateTableCommand,
  DescribeTableCommand,
  DynamoDBClient,
  ResourceInUseException,
  ResourceNotFoundException
} from "@aws-sdk/client-dynamodb";

const ENDPOINT = process.env.DYNAMODB_ENDPOINT?.trim() || "http://localhost:8000";
const REGION = process.env.AWS_REGION?.trim() || "local";

const TABLES = [
  {
    name: process.env.AUTH_USERS_TABLE || "fiery-trinity-auth-users",
    attributes: [{ AttributeName: "id", AttributeType: "S" }],
    keySchema: [{ AttributeName: "id", KeyType: "HASH" }]
  },
  {
    name: process.env.AUTH_IDENTITIES_TABLE || "fiery-trinity-auth-identities",
    attributes: [{ AttributeName: "id", AttributeType: "S" }],
    keySchema: [{ AttributeName: "id", KeyType: "HASH" }]
  },
  {
    name: process.env.AUTH_SESSIONS_TABLE || "fiery-trinity-auth-sessions",
    attributes: [{ AttributeName: "id", AttributeType: "S" }],
    keySchema: [{ AttributeName: "id", KeyType: "HASH" }]
  },
  {
    name: process.env.AUTH_API_KEYS_TABLE || "fiery-trinity-auth-api-keys",
    attributes: [
      { AttributeName: "key_prefix", AttributeType: "S" },
      { AttributeName: "user_id", AttributeType: "S" },
      { AttributeName: "created_at", AttributeType: "S" }
    ],
    keySchema: [{ AttributeName: "key_prefix", KeyType: "HASH" }],
    globalSecondaryIndexes: [
      {
        IndexName: "user_id-created_at-index",
        KeySchema: [
          { AttributeName: "user_id", KeyType: "HASH" },
          { AttributeName: "created_at", KeyType: "RANGE" }
        ],
        Projection: { ProjectionType: "ALL" }
      }
    ]
  }
];

const client = new DynamoDBClient({
  endpoint: ENDPOINT,
  region: REGION,
  credentials: { accessKeyId: "local", secretAccessKey: "local" }
});

async function tableExists(name) {
  try {
    await client.send(new DescribeTableCommand({ TableName: name }));
    return true;
  } catch (error) {
    if (error instanceof ResourceNotFoundException) return false;
    throw error;
  }
}

async function createTable({ name, attributes, keySchema, globalSecondaryIndexes }) {
  if (await tableExists(name)) {
    console.log(`  ✓ ${name} already exists`);
    return;
  }

  try {
    await client.send(
      new CreateTableCommand({
        TableName: name,
        AttributeDefinitions: attributes,
        KeySchema: keySchema,
        BillingMode: "PAY_PER_REQUEST",
        ...(globalSecondaryIndexes ? { GlobalSecondaryIndexes: globalSecondaryIndexes } : {})
      })
    );
    console.log(`  + ${name} created`);
  } catch (error) {
    if (error instanceof ResourceInUseException) {
      console.log(`  ✓ ${name} already exists`);
      return;
    }
    throw error;
  }
}

console.log(`Initializing tables at ${ENDPOINT}`);
for (const table of TABLES) {
  await createTable(table);
}
console.log("Done.");
