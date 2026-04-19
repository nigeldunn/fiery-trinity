import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export const SESSION_PREFIX = "fts";
export const API_KEY_PREFIX = "ftk";
export const DEFAULT_SESSION_TTL_DAYS = 7;

export function nowIso() {
  return new Date().toISOString();
}

export function createId(prefix) {
  return `${prefix}_${randomBytes(8).toString("hex")}`;
}

export function hashSecret(secret) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(secret, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

export function verifySecret(secret, encodedHash) {
  const [salt, expectedHex] = encodedHash.split(":");

  if (!salt || !expectedHex) {
    return false;
  }

  const actual = Buffer.from(scryptSync(secret, salt, 64).toString("hex"), "utf8");
  const expected = Buffer.from(expectedHex, "utf8");

  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function createOpaqueCredential(prefix) {
  const id = randomBytes(8).toString("hex");
  const secret = randomBytes(24).toString("hex");

  return {
    id,
    secret,
    value: `${prefix}_${id}_${secret}`
  };
}

export function parseOpaqueCredential(rawValue, expectedPrefix) {
  const [prefix, id, secret] = typeof rawValue === "string" ? rawValue.split("_") : [];

  if (prefix !== expectedPrefix || !id || !secret) {
    return null;
  }

  return { id, secret };
}

export function parseScopes(scopes) {
  if (Array.isArray(scopes)) {
    return scopes;
  }

  if (typeof scopes === "string" && scopes.trim()) {
    return JSON.parse(scopes);
  }

  return [];
}

export function sessionExpiry(days = DEFAULT_SESSION_TTL_DAYS) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

export function hydrateUser(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    email: row.primary_email,
    displayName: row.display_name,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function hydrateApiKey(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    keyPrefix: row.key_prefix,
    scopes: parseScopes(row.scopes),
    lastUsedAt: row.last_used_at,
    expiresAt: row.expires_at,
    revokedAt: row.revoked_at,
    createdAt: row.created_at
  };
}
