import test from "node:test";
import assert from "node:assert/strict";
import { getServerAuthInfo } from "./auth.js";

test("server auth exposes DynamoDB persistence info", async () => {
  const prev = {
    endpoint: process.env.DYNAMODB_ENDPOINT,
    users: process.env.AUTH_USERS_TABLE,
    identities: process.env.AUTH_IDENTITIES_TABLE,
    sessions: process.env.AUTH_SESSIONS_TABLE,
    apiKeys: process.env.AUTH_API_KEYS_TABLE
  };

  process.env.DYNAMODB_ENDPOINT = "http://localhost:8000";
  process.env.AUTH_USERS_TABLE = "test-users";
  process.env.AUTH_IDENTITIES_TABLE = "test-identities";
  process.env.AUTH_SESSIONS_TABLE = "test-sessions";
  process.env.AUTH_API_KEYS_TABLE = "test-api-keys";

  try {
    const info = await getServerAuthInfo();

    assert.equal(info.driver, "dynamodb");
    assert.equal(info.endpoint, "http://localhost:8000");
    assert.equal(info.tables.users, "test-users");
    assert.equal(info.tables.identities, "test-identities");
    assert.equal(info.tables.sessions, "test-sessions");
    assert.equal(info.tables.apiKeys, "test-api-keys");
  } finally {
    process.env.DYNAMODB_ENDPOINT = prev.endpoint;
    process.env.AUTH_USERS_TABLE = prev.users;
    process.env.AUTH_IDENTITIES_TABLE = prev.identities;
    process.env.AUTH_SESSIONS_TABLE = prev.sessions;
    process.env.AUTH_API_KEYS_TABLE = prev.apiKeys;
  }
});
