import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repositoryRoot = path.resolve(__dirname, "../..");
const defaultDatabasePath = path.join(repositoryRoot, "data", "fiery-trinity-auth.sqlite");

let database;

function ensureParentDirectory(filePath) {
  mkdirSync(path.dirname(filePath), { recursive: true });
}

function getDatabasePath() {
  return process.env.AUTH_DB_PATH?.trim() || defaultDatabasePath;
}

function getDatabase() {
  if (!database) {
    const databasePath = getDatabasePath();
    ensureParentDirectory(databasePath);
    database = new DatabaseSync(databasePath);
    migrate(database);
  }

  return database;
}

function migrate(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      primary_email TEXT NOT NULL,
      display_name TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_identities (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      provider_type TEXT NOT NULL,
      provider_subject TEXT NOT NULL,
      provider_username TEXT,
      email_at_auth_time TEXT,
      created_at TEXT NOT NULL,
      last_used_at TEXT NOT NULL,
      UNIQUE(provider_type, provider_subject),
      FOREIGN KEY(user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS web_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      session_secret_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      revoked_at TEXT,
      created_at TEXT NOT NULL,
      last_seen_at TEXT NOT NULL,
      ip_address TEXT,
      user_agent TEXT,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS api_keys (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      key_prefix TEXT NOT NULL UNIQUE,
      secret_hash TEXT NOT NULL,
      scopes TEXT NOT NULL,
      last_used_at TEXT,
      expires_at TEXT,
      revoked_at TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );
  `);
}

function getUserById(userId) {
  return hydrateUser(getDatabase().prepare("SELECT * FROM users WHERE id = ?").get(userId));
}

export function getSqliteStoreInfo() {
  return {
    driver: "sqlite",
    databasePath: getDatabasePath()
  };
}

export async function resolveOrCreateUserFromIdentity(input) {
  const { providerType, providerSubject, email, displayName, providerUsername } = input;
  const db = getDatabase();
  const timestamp = nowIso();
  const identityRow = db
    .prepare(
      `SELECT user_id
         FROM user_identities
        WHERE provider_type = ?
          AND provider_subject = ?`
    )
    .get(providerType, providerSubject);

  if (identityRow?.user_id) {
    db.prepare(
      `UPDATE user_identities
          SET last_used_at = ?, email_at_auth_time = COALESCE(?, email_at_auth_time)
        WHERE provider_type = ?
          AND provider_subject = ?`
    ).run(timestamp, email || null, providerType, providerSubject);

    return getUserById(identityRow.user_id);
  }

  const userId = createId("usr");
  const identityId = createId("ident");
  const safeEmail = email?.trim() || `${providerSubject}@unknown.local`;
  const safeDisplayName = displayName?.trim() || safeEmail;

  db.prepare(
    `INSERT INTO users (id, primary_email, display_name, status, created_at, updated_at)
     VALUES (?, ?, ?, 'active', ?, ?)`
  ).run(userId, safeEmail, safeDisplayName, timestamp, timestamp);

  db.prepare(
    `INSERT INTO user_identities (
       id, user_id, provider_type, provider_subject, provider_username, email_at_auth_time, created_at, last_used_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(identityId, userId, providerType, providerSubject, providerUsername || null, safeEmail, timestamp, timestamp);

  return getUserById(userId);
}

export async function createWebSession({ userId, ipAddress = null, userAgent = null, ttlDays } = {}) {
  const db = getDatabase();
  const timestamp = nowIso();
  const credential = createOpaqueCredential(SESSION_PREFIX);

  db.prepare(
    `INSERT INTO web_sessions (
       id, user_id, session_secret_hash, expires_at, revoked_at, created_at, last_seen_at, ip_address, user_agent
     ) VALUES (?, ?, ?, ?, NULL, ?, ?, ?, ?)`
  ).run(
    credential.id,
    userId,
    hashSecret(credential.secret),
    sessionExpiry(ttlDays),
    timestamp,
    timestamp,
    ipAddress,
    userAgent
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

  const db = getDatabase();
  const sessionRow = db.prepare("SELECT * FROM web_sessions WHERE id = ?").get(parsed.id);

  if (!sessionRow || sessionRow.revoked_at) {
    return null;
  }

  if (new Date(sessionRow.expires_at).getTime() <= Date.now()) {
    return null;
  }

  if (!verifySecret(parsed.secret, sessionRow.session_secret_hash)) {
    return null;
  }

  db.prepare("UPDATE web_sessions SET last_seen_at = ? WHERE id = ?").run(nowIso(), parsed.id);
  const user = getUserById(sessionRow.user_id);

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

  const result = getDatabase()
    .prepare("UPDATE web_sessions SET revoked_at = COALESCE(revoked_at, ?) WHERE id = ?")
    .run(nowIso(), parsed.id);

  return result.changes > 0;
}

export async function listApiKeysForUser(userId) {
  return getDatabase()
    .prepare("SELECT * FROM api_keys WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId)
    .map(hydrateApiKey);
}

export async function createApiKey({ userId, name, scopes = [] }) {
  const db = getDatabase();
  const timestamp = nowIso();
  const credential = createOpaqueCredential(API_KEY_PREFIX);
  const id = createId("key");

  db.prepare(
    `INSERT INTO api_keys (
       id, user_id, name, key_prefix, secret_hash, scopes, last_used_at, expires_at, revoked_at, created_at
     ) VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, NULL, ?)`
  ).run(id, userId, name.trim(), `${API_KEY_PREFIX}_${credential.id}`, hashSecret(credential.secret), JSON.stringify(scopes), timestamp);

  return {
    apiKey: hydrateApiKey(db.prepare("SELECT * FROM api_keys WHERE id = ?").get(id)),
    secret: credential.value
  };
}

export async function revokeApiKey({ userId, apiKeyId }) {
  const result = getDatabase()
    .prepare(
      `UPDATE api_keys
          SET revoked_at = COALESCE(revoked_at, ?)
        WHERE id = ?
          AND user_id = ?`
    )
    .run(nowIso(), apiKeyId, userId);

  return result.changes > 0;
}

export async function authenticateApiKey(rawValue) {
  const parsed = parseOpaqueCredential(rawValue, API_KEY_PREFIX);

  if (!parsed) {
    return null;
  }

  const db = getDatabase();
  const keyRow = db.prepare("SELECT * FROM api_keys WHERE key_prefix = ?").get(`${API_KEY_PREFIX}_${parsed.id}`);

  if (!keyRow || keyRow.revoked_at) {
    return null;
  }

  if (keyRow.expires_at && new Date(keyRow.expires_at).getTime() <= Date.now()) {
    return null;
  }

  if (!verifySecret(parsed.secret, keyRow.secret_hash)) {
    return null;
  }

  db.prepare("UPDATE api_keys SET last_used_at = ? WHERE id = ?").run(nowIso(), keyRow.id);
  const user = getUserById(keyRow.user_id);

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
