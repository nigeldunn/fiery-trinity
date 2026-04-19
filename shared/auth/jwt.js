import { createPublicKey, verify } from "node:crypto";

const JWKS_CACHE_TTL_MS = 60 * 60 * 1000;
const jwksCache = new Map();

function base64UrlDecode(segment) {
  const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - (normalized.length % 4 || 4)) % 4);
  return Buffer.from(`${normalized}${padding}`, "base64");
}

function decodeJson(segment) {
  return JSON.parse(base64UrlDecode(segment).toString("utf8"));
}

async function fetchJwks(issuer) {
  const url = `${issuer.replace(/\/$/, "")}/.well-known/jwks.json`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch JWKS from ${url}: ${response.status}`);
  }

  const body = await response.json();
  return body.keys ?? [];
}

async function getSigningKey(issuer, kid) {
  const cached = jwksCache.get(issuer);
  const now = Date.now();
  const cacheFresh = cached && now - cached.fetchedAt < JWKS_CACHE_TTL_MS;

  if (cacheFresh) {
    const match = cached.keys.find((key) => key.kid === kid);

    if (match) {
      return match;
    }
  }

  const keys = await fetchJwks(issuer);
  jwksCache.set(issuer, { keys, fetchedAt: now });
  return keys.find((key) => key.kid === kid) ?? null;
}

export async function verifyCognitoIdToken(token, { issuer, clientId, now = Date.now() } = {}) {
  if (!token || typeof token !== "string") {
    throw new Error("Missing ID token");
  }

  if (!issuer) {
    throw new Error("Missing Cognito issuer");
  }

  if (!clientId) {
    throw new Error("Missing Cognito client ID");
  }

  const parts = token.split(".");

  if (parts.length !== 3) {
    throw new Error("Malformed JWT");
  }

  const [headerSegment, payloadSegment, signatureSegment] = parts;
  const header = decodeJson(headerSegment);
  const claims = decodeJson(payloadSegment);

  if (header.alg !== "RS256") {
    throw new Error(`Unsupported JWT algorithm: ${header.alg}`);
  }

  if (!header.kid) {
    throw new Error("JWT header missing kid");
  }

  const jwk = await getSigningKey(issuer, header.kid);

  if (!jwk) {
    throw new Error(`No JWKS key matches kid ${header.kid}`);
  }

  const publicKey = createPublicKey({ key: jwk, format: "jwk" });
  const signedData = Buffer.from(`${headerSegment}.${payloadSegment}`, "utf8");
  const signature = base64UrlDecode(signatureSegment);
  const signatureValid = verify("RSA-SHA256", signedData, publicKey, signature);

  if (!signatureValid) {
    throw new Error("JWT signature verification failed");
  }

  if (claims.iss !== issuer) {
    throw new Error(`Unexpected JWT issuer: ${claims.iss}`);
  }

  if (claims.token_use && claims.token_use !== "id") {
    throw new Error(`Unexpected token_use: ${claims.token_use}`);
  }

  const audience = claims.aud;
  const audienceMatches = Array.isArray(audience)
    ? audience.includes(clientId)
    : audience === clientId;

  if (!audienceMatches) {
    throw new Error("JWT audience does not match configured client ID");
  }

  if (typeof claims.exp !== "number" || claims.exp * 1000 <= now) {
    throw new Error("JWT is expired");
  }

  if (typeof claims.nbf === "number" && claims.nbf * 1000 > now) {
    throw new Error("JWT is not yet valid");
  }

  return claims;
}

export function __resetJwksCacheForTests() {
  jwksCache.clear();
}
