import { authenticateApiKey } from "@fiery-trinity/auth/store";

const DEFAULT_INTERNAL_API_TOKEN = "fiery-trinity-dev-internal-token";

function getAuthorizationValue(headers = {}) {
  return headers.authorization || headers.Authorization || "";
}

function getApiKeyCandidate(headers = {}) {
  const authorization = getAuthorizationValue(headers);

  if (typeof authorization === "string" && authorization.startsWith("Bearer ")) {
    return authorization.slice("Bearer ".length).trim();
  }

  return headers["x-api-key"] || headers["X-API-Key"] || "";
}

function getInternalApiToken() {
  return process.env.INTERNAL_API_TOKEN?.trim() || DEFAULT_INTERNAL_API_TOKEN;
}

export async function createAuthContext(headers = {}) {
  const authorization = getAuthorizationValue(headers);
  const internalUserId = headers["x-fiery-user-id"] || headers["X-Fiery-User-Id"];

  if (authorization === `Bearer ${getInternalApiToken()}`) {
    if (!internalUserId) {
      return null;
    }

    return {
      actorType: "user",
      authMethod: "internal_service",
      userId: String(internalUserId),
      scopes: ["web:trusted"]
    };
  }

  const apiKey = getApiKeyCandidate(headers);

  if (!apiKey) {
    return null;
  }

  const authenticated = await authenticateApiKey(String(apiKey));

  if (!authenticated) {
    return null;
  }

  return {
    actorType: authenticated.actorType,
    authMethod: authenticated.authMethod,
    userId: authenticated.user.id,
    apiKeyId: authenticated.apiKeyId,
    scopes: authenticated.scopes
  };
}
