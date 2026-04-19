import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  UpdateCommand
} from "@aws-sdk/lib-dynamodb";
import {
  API_KEY_PREFIX,
  SESSION_PREFIX,
  createId,
  createOpaqueCredential,
  hashSecret,
  hydrateApiKey,
  hydrateUser,
  nowIso,
  parseOpaqueCredential,
  parseScopes,
  sessionExpiry,
  verifySecret
} from "./common.js";

let documentClient;

function getRequiredEnv(name) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing ${name}`);
  }

  return value;
}

function buildClientConfig() {
  const endpoint = process.env.DYNAMODB_ENDPOINT?.trim();

  if (!endpoint) {
    return {};
  }

  return {
    endpoint,
    region: process.env.AWS_REGION?.trim() || "local",
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID?.trim() || "local",
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY?.trim() || "local"
    }
  };
}

function getClient() {
  if (!documentClient) {
    documentClient = DynamoDBDocumentClient.from(new DynamoDBClient(buildClientConfig()));
  }

  return documentClient;
}

function tableNames() {
  return {
    users: getRequiredEnv("AUTH_USERS_TABLE"),
    identities: getRequiredEnv("AUTH_IDENTITIES_TABLE"),
    sessions: getRequiredEnv("AUTH_SESSIONS_TABLE"),
    apiKeys: getRequiredEnv("AUTH_API_KEYS_TABLE")
  };
}

async function getUserById(userId) {
  const { users } = tableNames();
  const result = await getClient().send(
    new GetCommand({
      TableName: users,
      Key: { id: userId }
    })
  );

  return hydrateUser(result.Item);
}

export function getAuthStoreInfo() {
  return {
    driver: "dynamodb",
    endpoint: process.env.DYNAMODB_ENDPOINT?.trim() || "aws",
    tables: tableNames()
  };
}

export async function resolveOrCreateUserFromIdentity({
  providerType,
  providerSubject,
  email,
  displayName,
  providerUsername
}) {
  const client = getClient();
  const { users, identities } = tableNames();
  const timestamp = nowIso();
  const identityKey = `${providerType}#${providerSubject}`;
  const existingIdentity = await client.send(
    new GetCommand({
      TableName: identities,
      Key: { id: identityKey }
    })
  );

  if (existingIdentity.Item?.user_id) {
    await client.send(
      new UpdateCommand({
        TableName: identities,
        Key: { id: identityKey },
        UpdateExpression: "SET last_used_at = :timestamp, email_at_auth_time = if_not_exists(email_at_auth_time, :email)",
        ExpressionAttributeValues: {
          ":timestamp": timestamp,
          ":email": email || null
        }
      })
    );

    return getUserById(existingIdentity.Item.user_id);
  }

  const userId = createId("usr");
  const safeEmail = email?.trim() || `${providerSubject}@unknown.local`;
  const safeDisplayName = displayName?.trim() || safeEmail;

  await client.send(
    new PutCommand({
      TableName: users,
      Item: {
        id: userId,
        primary_email: safeEmail,
        display_name: safeDisplayName,
        status: "active",
        created_at: timestamp,
        updated_at: timestamp
      }
    })
  );

  await client.send(
    new PutCommand({
      TableName: identities,
      Item: {
        id: identityKey,
        user_id: userId,
        provider_type: providerType,
        provider_subject: providerSubject,
        provider_username: providerUsername || null,
        email_at_auth_time: safeEmail,
        created_at: timestamp,
        last_used_at: timestamp
      }
    })
  );

  return getUserById(userId);
}

export async function createWebSession({ userId, ipAddress = null, userAgent = null, ttlDays } = {}) {
  const client = getClient();
  const { sessions } = tableNames();
  const timestamp = nowIso();
  const credential = createOpaqueCredential(SESSION_PREFIX);

  await client.send(
    new PutCommand({
      TableName: sessions,
      Item: {
        id: credential.id,
        user_id: userId,
        session_secret_hash: hashSecret(credential.secret),
        expires_at: sessionExpiry(ttlDays),
        revoked_at: null,
        created_at: timestamp,
        last_seen_at: timestamp,
        ip_address: ipAddress,
        user_agent: userAgent
      }
    })
  );

  return {
    token: credential.value,
    sessionId: credential.id
  };
}

export async function authenticateWebSession(rawToken) {
  const parsed = parseOpaqueCredential(rawToken, SESSION_PREFIX);

  if (!parsed) {
    return null;
  }

  const client = getClient();
  const { sessions } = tableNames();
  const sessionResult = await client.send(
    new GetCommand({
      TableName: sessions,
      Key: { id: parsed.id }
    })
  );
  const sessionRow = sessionResult.Item;

  if (!sessionRow || sessionRow.revoked_at) {
    return null;
  }

  if (new Date(sessionRow.expires_at).getTime() <= Date.now()) {
    return null;
  }

  if (!verifySecret(parsed.secret, sessionRow.session_secret_hash)) {
    return null;
  }

  await client.send(
    new UpdateCommand({
      TableName: sessions,
      Key: { id: parsed.id },
      UpdateExpression: "SET last_seen_at = :timestamp",
      ExpressionAttributeValues: {
        ":timestamp": nowIso()
      }
    })
  );

  const user = await getUserById(sessionRow.user_id);

  if (!user || user.status !== "active") {
    return null;
  }

  return {
    actorType: "user",
    authMethod: "web_session",
    sessionId: sessionRow.id,
    user,
    scopes: ["session:web"]
  };
}

export async function revokeWebSession(rawToken) {
  const parsed = parseOpaqueCredential(rawToken, SESSION_PREFIX);

  if (!parsed) {
    return false;
  }

  const { sessions } = tableNames();
  await getClient().send(
    new UpdateCommand({
      TableName: sessions,
      Key: { id: parsed.id },
      UpdateExpression: "SET revoked_at = if_not_exists(revoked_at, :timestamp)",
      ExpressionAttributeValues: {
        ":timestamp": nowIso()
      }
    })
  );

  return true;
}

export async function listApiKeysForUser(userId) {
  const { apiKeys } = tableNames();
  const result = await getClient().send(
    new QueryCommand({
      TableName: apiKeys,
      IndexName: "user_id-created_at-index",
      KeyConditionExpression: "user_id = :userId",
      ExpressionAttributeValues: {
        ":userId": userId
      },
      ScanIndexForward: false
    })
  );

  return (result.Items || []).map(hydrateApiKey);
}

export async function createApiKey({ userId, name, scopes = [] }) {
  const { apiKeys } = tableNames();
  const timestamp = nowIso();
  const credential = createOpaqueCredential(API_KEY_PREFIX);
  const id = createId("key");

  await getClient().send(
    new PutCommand({
      TableName: apiKeys,
      Item: {
        key_prefix: `${API_KEY_PREFIX}_${credential.id}`,
        id,
        user_id: userId,
        name: name.trim(),
        secret_hash: hashSecret(credential.secret),
        scopes: JSON.stringify(scopes),
        last_used_at: null,
        expires_at: null,
        revoked_at: null,
        created_at: timestamp
      }
    })
  );

  return {
    apiKey: hydrateApiKey({
      id,
      user_id: userId,
      name: name.trim(),
      key_prefix: `${API_KEY_PREFIX}_${credential.id}`,
      scopes: JSON.stringify(scopes),
      last_used_at: null,
      expires_at: null,
      revoked_at: null,
      created_at: timestamp
    }),
    secret: credential.value
  };
}

export async function revokeApiKey({ userId, apiKeyId }) {
  const { apiKeys } = tableNames();
  const result = await getClient().send(
    new QueryCommand({
      TableName: apiKeys,
      IndexName: "user_id-created_at-index",
      KeyConditionExpression: "user_id = :userId",
      FilterExpression: "id = :apiKeyId",
      ExpressionAttributeValues: {
        ":userId": userId,
        ":apiKeyId": apiKeyId
      },
      Limit: 1
    })
  );
  const item = result.Items?.[0];

  if (!item?.key_prefix) {
    return false;
  }

  await getClient().send(
    new UpdateCommand({
      TableName: apiKeys,
      Key: { key_prefix: item.key_prefix },
      UpdateExpression: "SET revoked_at = if_not_exists(revoked_at, :timestamp)",
      ExpressionAttributeValues: {
        ":timestamp": nowIso()
      }
    })
  );

  return true;
}

export async function authenticateApiKey(rawValue) {
  const parsed = parseOpaqueCredential(rawValue, API_KEY_PREFIX);

  if (!parsed) {
    return null;
  }

  const { apiKeys } = tableNames();
  const keyPrefix = `${API_KEY_PREFIX}_${parsed.id}`;
  const result = await getClient().send(
    new GetCommand({
      TableName: apiKeys,
      Key: { key_prefix: keyPrefix }
    })
  );
  const keyRow = result.Item;

  if (!keyRow || keyRow.revoked_at) {
    return null;
  }

  if (keyRow.expires_at && new Date(keyRow.expires_at).getTime() <= Date.now()) {
    return null;
  }

  if (!verifySecret(parsed.secret, keyRow.secret_hash)) {
    return null;
  }

  await getClient().send(
    new UpdateCommand({
      TableName: apiKeys,
      Key: { key_prefix: keyPrefix },
      UpdateExpression: "SET last_used_at = :timestamp",
      ExpressionAttributeValues: {
        ":timestamp": nowIso()
      }
    })
  );

  const user = await getUserById(keyRow.user_id);

  if (!user || user.status !== "active") {
    return null;
  }

  return {
    actorType: "user",
    authMethod: "api_key",
    apiKeyId: keyRow.id,
    user,
    scopes: parseScopes(keyRow.scopes)
  };
}
