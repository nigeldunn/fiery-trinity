function getDriver() {
  return process.env.AUTH_STORE_DRIVER?.trim() || "sqlite";
}

async function getStore() {
  return getDriver() === "dynamodb" ? import("./dynamodb-store.js") : import("./sqlite-store.js");
}

export async function getAuthStoreInfo() {
  const store = await getStore();
  return getDriver() === "dynamodb" ? store.getDynamoDbStoreInfo() : store.getSqliteStoreInfo();
}

export async function resolveOrCreateUserFromIdentity(input) {
  return (await getStore()).resolveOrCreateUserFromIdentity(input);
}

export async function createWebSession(input) {
  return (await getStore()).createWebSession(input);
}

export async function authenticateWebSession(input) {
  return (await getStore()).authenticateWebSession(input);
}

export async function revokeWebSession(input) {
  return (await getStore()).revokeWebSession(input);
}

export async function listApiKeysForUser(input) {
  return (await getStore()).listApiKeysForUser(input);
}

export async function createApiKey(input) {
  return (await getStore()).createApiKey(input);
}

export async function revokeApiKey(input) {
  return (await getStore()).revokeApiKey(input);
}

export async function authenticateApiKey(input) {
  return (await getStore()).authenticateApiKey(input);
}
